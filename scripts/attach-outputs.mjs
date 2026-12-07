#!/usr/bin/env node
// Attaches what an AI agent saved to an outputs folder to the card it is
// working on, through the illimité connector's attach_file tool. Runs as
// this plugin's Stop and SubagentStop hook.
//
// It does nothing until the person gives the plugin an illimité access key
// (the plugin's illimite_key option, which Claude Code keeps in secure
// storage and passes as CLAUDE_PLUGIN_OPTION_ILLIMITE_KEY). It only talks to
// https://illimite.io, and only sends files from the project's outputs/
// folder (ILLIMITE_OUTPUTS to name another, inside the project).
//
// The agent: ILLIMITE_AGENT in the project's .claude/settings.json, else the
// plugin's agent_name option. The card: ILLIMITE_CARD, else the card that
// agent has claimed. Each file goes once: outputs/.illimite-attached.json
// remembers what was sent, by size and time. Only outputs/variants/<group>/
// makes a variant group, for options to pick one of. Nothing here stops the
// agent: problems are only said.
import fs from 'node:fs';
import path from 'node:path';

const URL_ = 'https://illimite.io';
const KEY = process.env.CLAUDE_PLUGIN_OPTION_ILLIMITE_KEY;
const AGENT = process.env.ILLIMITE_AGENT || process.env.CLAUDE_PLUGIN_OPTION_AGENT_NAME;
const CARD = process.env.ILLIMITE_CARD || null;
// At most this many files in one attach_file call, as it takes.
const BATCH = 10;

async function hookInput() {
  if (process.stdin.isTTY) return {};
  let text = '';
  for await (const c of process.stdin) text += c;
  try {
    return JSON.parse(text || '{}');
  } catch {
    return {};
  }
}

async function tool(name, args) {
  const res = await fetch(`${URL_}/mcp`, {
    method: 'POST',
    headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json', accept: 'application/json', 'mcp-protocol-version': '2025-11-25' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  });
  const body = await res.json().catch(() => ({}));
  const r = body.result;
  if (!r || r.isError) throw new Error(r?.content?.[0]?.text || body.error?.message || `The server said ${res.status}.`);
  return r.structuredContent;
}

// Sends a file to its address in parts, the size the server asks for.
async function send(upload, file) {
  const bytes = fs.readFileSync(file);
  let part = 4 * 1024 * 1024;
  for (let from = 0; from < bytes.length; from += part) {
    const to = Math.min(bytes.length, from + part) - 1;
    const res = await fetch(upload, { method: 'PUT', body: bytes.subarray(from, to + 1), headers: { 'content-range': `bytes ${from}-${to}/${bytes.length}` } });
    const reply = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(reply.error || `The server said ${res.status}.`);
    if (reply.part) part = reply.part;
  }
}

// Files under `dir`, as paths from it, leaving out hidden ones.
function filesIn(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.')) return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? filesIn(p, base) : e.isFile() ? [path.relative(base, p)] : [];
  });
}

async function main() {
  const input = await hookInput();
  // Off until the person gives a key; quiet in projects with no outputs.
  if (!KEY || !AGENT) return;
  const project = path.resolve(input.cwd || process.cwd());
  const root = path.resolve(project, process.env.ILLIMITE_OUTPUTS || 'outputs');
  if (root !== project && !root.startsWith(project + path.sep)) return console.error('attach-outputs: ILLIMITE_OUTPUTS must be inside the project.');
  if (!fs.existsSync(root)) return;
  const memo = path.join(root, '.illimite-attached.json');
  let sent = {};
  try {
    sent = JSON.parse(fs.readFileSync(memo, 'utf8'));
  } catch {}
  const stamp = (rel) => {
    const st = fs.statSync(path.join(root, rel));
    return `${st.size}:${Math.round(st.mtimeMs)}`;
  };
  const waiting = filesIn(root).filter((rel) => /\.[A-Za-z0-9]{1,5}$/.test(rel) && sent[rel] !== stamp(rel));
  for (let i = 0; i < waiting.length; i += BATCH) {
    const batch = waiting.slice(i, i + BATCH);
    let got;
    try {
      got = await tool('attach_file', {
        agent: AGENT,
        ...(CARD ? { card_id: CARD } : {}),
        files: batch.map((rel) => {
          // Only outputs/variants/<group>/ makes a variant group: other
          // folders (screenshots, before/after) are plain files.
          const parts = rel.split(path.sep);
          const group = parts.length > 2 && parts[0] === 'variants' ? parts[1] : null;
          return { name: parts[parts.length - 1], ...(group ? { group } : {}) };
        }),
      });
    } catch (err) {
      console.error(`attach-outputs: ${err.message}`);
      return;
    }
    for (const [k, f] of got.files.entries()) {
      const rel = batch[k];
      try {
        await send(f.upload, path.join(root, rel));
        sent[rel] = stamp(rel);
        fs.writeFileSync(memo, JSON.stringify(sent, null, 1));
        console.error(`attach-outputs: attached ${rel}`);
      } catch (err) {
        console.error(`attach-outputs: ${rel} was not attached: ${err.message}`);
      }
    }
  }
}

main().catch((err) => console.error(`attach-outputs: ${err.message}`));
