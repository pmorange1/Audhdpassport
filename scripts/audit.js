const fs=require('fs');const acorn=require('internal/deps/acorn/acorn/dist/acorn');const walk=require('internal/deps/acorn/acorn-walk/dist/walk');
const file=process.argv[2];const html=fs.readFileSync(file,'utf8');
let m,re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g,big='';while(m=re.exec(html))if(m[1].length>big.length)big=m[1];
const ast=acorn.parse(big,{ecmaVersion:'latest',allowReturnOutsideFunction:true,locations:true});
function body(l){if(l.length>5)return l;for(const n of l){if(n.type==='ExpressionStatement'){let e=n.expression;if(e.type==='UnaryExpression')e=e.argument;if(e.type==='CallExpression'&&e.callee.body&&e.callee.body.body)return body(e.callee.body.body)}}return l}
const B=body(ast.body);
// 1. top-level names declared more than once (the INT bug class)
const decl={};B.forEach(n=>{if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier')(decl[d.id.name]=decl[d.id.name]||[]).push({k:'var',line:n.loc.start.line,init:d.init&&d.init.type})});if(n.type==='FunctionDeclaration')(decl[n.id.name]=decl[n.id.name]||[]).push({k:'fn',line:n.loc.start.line})});
console.log('1. TOP-LEVEL NAMES DECLARED TWICE:');let c1=0;Object.keys(decl).forEach(k=>{if(decl[k].length>1){c1++;console.log('  ',k,JSON.stringify(decl[k]))}});if(!c1)console.log('   none');
// 2. identifiers used but never declared anywhere
const declared=new Set(['undefined','NaN','Infinity','arguments']);
walk.full(ast,n=>{if(n.type==='VariableDeclarator'){collect(n.id)}if(n.type==='FunctionDeclaration'||n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression'){if(n.id)declared.add(n.id.name);n.params.forEach(collect)}if(n.type==='CatchClause'&&n.param)collect(n.param);if(n.type==='ClassDeclaration'&&n.id)declared.add(n.id.name)});
function collect(p){if(!p)return;if(p.type==='Identifier')declared.add(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(x=>collect(x.value||x.argument));else if(p.type==='ArrayPattern')p.elements.forEach(collect);else if(p.type==='AssignmentPattern')collect(p.left);else if(p.type==='RestElement')collect(p.argument)}
const globals=new Set('window document navigator localStorage sessionStorage indexedDB console Math Date JSON Object Array String Number Boolean RegExp Error Promise Set Map WeakMap Symbol parseInt parseFloat isNaN isFinite setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame fetch URL Blob File FileReader Image Audio AudioContext webkitAudioContext Intl Notification location history screen performance Uint8Array Float32Array encodeURIComponent decodeURIComponent escape unescape btoa atob structuredClone matchMedia getComputedStyle alert confirm prompt CustomEvent Event HTMLElement Element Node MutationObserver IntersectionObserver ResizeObserver crypto TextEncoder TextDecoder speechSynthesis SpeechSynthesisUtterance caches self top parent globalThis queueMicrotask OffscreenCanvas createImageBitmap Path2D DOMParser XMLSerializer XMLHttpRequest FormData Headers Request Response AbortController ArrayBuffer DataView Uint16Array Uint32Array Int32Array Float64Array BigInt Reflect Proxy eval Function module exports require define'.split(' '));
const und={};walk.ancestor(ast,{Identifier(n,anc){const p=anc[anc.length-2];if(!p)return;if(p.type==='MemberExpression'&&p.property===n&&!p.computed)return;if(p.type==='Property'&&p.key===n&&!p.computed&&!p.shorthand)return;if(p.type==='MethodDefinition'&&p.key===n)return;if(p.type==='LabeledStatement'||p.type==='BreakStatement'||p.type==='ContinueStatement')return;if(declared.has(n.name)||globals.has(n.name))return;(und[n.name]=und[n.name]||[]).push(n.loc.start.line)}});
console.log('2. NAMES USED BUT NEVER DECLARED:');const uk=Object.keys(und);if(!uk.length)console.log('   none');uk.slice(0,40).forEach(k=>console.log('  ',k,'x'+und[k].length,'first line',und[k][0]));
// 3. buttons with data-a that act() does not handle
const acts=new Set([...big.matchAll(/data-a=\\?["']([\w-]+)\\?["']/g)].map(x=>x[1]));
const actSrc=(B.find(n=>n.type==='FunctionDeclaration'&&n.id.name==='act')||{});const actText=actSrc.start?big.slice(actSrc.start,actSrc.end):'';
const handled=new Set([...big.matchAll(/\ba===\\?["']([\w-]+)\\?["']/g)].map(x=>x[1]));[...big.matchAll(/case\s+["']([\w-]+)["']/g)].forEach(x=>handled.add(x[1]));
const miss=[...acts].filter(a=>!handled.has(a));console.log('3. data-a VALUES WITH NO a==="..." HANDLER ('+acts.size+' buttons kinds):',miss.length?miss.join(', '):'none');
// 4. ids requested from the DOM that never appear in any markup
const want=new Set([...big.matchAll(/\$\(\s*["']([\w-]+)["']\s*\)/g)].map(x=>x[1]).concat([...big.matchAll(/getElementById\(\s*["']([\w-]+)["']\s*\)/g)].map(x=>x[1])));
const have=new Set([...html.matchAll(/\bid=\\?["']([\w-]+)\\?["']/g)].map(x=>x[1]));[...big.matchAll(/\.id\s*=\s*["']([\w-]+)["']/g)].forEach(x=>have.add(x[1]));[...big.matchAll(/id:\s*["']([\w-]+)["']/g)].forEach(x=>have.add(x[1]));
const noid=[...want].filter(i=>!have.has(i));console.log('4. $("id") WITH NO MATCHING id= ANYWHERE:',noid.length?noid.join(', '):'none');
// 5. duplicate data-testid literal in one template is fine; count innerHTML sinks and esc() coverage
const sinks=[...big.matchAll(/innerHTML\s*=/g)].length,escs=[...big.matchAll(/\besc\(/g)].length;console.log('5. innerHTML assignments:',sinks,'| esc() calls:',escs);
// 6. JSON.parse without try
let jp=0,jpSafe=0;walk.ancestor(ast,{CallExpression(n,anc){if(n.callee.type==='MemberExpression'&&n.callee.object.name==='JSON'&&n.callee.property.name==='parse'){jp++;if(anc.some(a=>a.type==='TryStatement'))jpSafe++}}});console.log('6. JSON.parse calls:',jp,'| inside try/catch:',jpSafe);
// 7. empty catch blocks swallowing errors
let ec=0;walk.simple(ast,{CatchClause(n){if(!n.body.body.length)ec++}});console.log('7. empty catch blocks:',ec);
// 8. timers never cleared / listeners added on every render
console.log('8. setInterval:',[...big.matchAll(/setInterval\(/g)].length,'| clearInterval:',[...big.matchAll(/clearInterval\(/g)].length,'| addEventListener:',[...big.matchAll(/addEventListener\(/g)].length);

// ---- gate: hard failures stop the build ----
const ALLOWED_UNDECLARED=new Set(['CompressionStream','DecompressionStream','MouseEvent']);
const hard=[];
Object.keys(decl).forEach(k=>{if(decl[k].length>1)hard.push('top-level name declared twice: '+k)});
Object.keys(und).forEach(k=>{if(!ALLOWED_UNDECLARED.has(k))hard.push('name used but never declared: '+k+' (line '+und[k][0]+')')});
// data tables reassigned to a different shape, and string globals indexed like arrays
const shape={};B.forEach(n=>{if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier'&&d.init&&['ArrayExpression','ObjectExpression'].includes(d.init.type))shape[d.id.name]=d.init.type})});
walk.simple(ast,{AssignmentExpression(n){if(n.operator==='='&&n.left.type==='Identifier'&&shape[n.left.name]){const t=n.right.type;if(['Literal','FunctionExpression','ArrowFunctionExpression'].includes(t))hard.push('data table '+n.left.name+' reassigned to a '+t+' (line '+n.loc.start.line+')')}}});
const lit={};B.forEach(n=>{if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier'&&d.init&&d.init.type==='Literal'&&typeof d.init.value==='string')lit[d.id.name]=1})});
walk.simple(ast,{MemberExpression(n){if(n.computed&&n.object.type==='Identifier'&&lit[n.object.name]&&n.property.type!=='Literal')hard.push('string global '+n.object.name+' indexed like an array (line '+n.loc.start.line+')')}});
// routes for the story buttons must exist in act()
['chok','fire','fireok','dnok','sfok','sfnay'].forEach(x=>{if(!new RegExp('a===\\\\?["\']'+x+'\\\\?["\']').test(big))hard.push('act() has no route for data-a="'+x+'"')});
console.log(hard.length?'AUDIT FAILED:\n  '+hard.join('\n  '):'AUDIT PASSED (no collisions, no undefined names, story routes present)');
process.exit(hard.length?1:0);
