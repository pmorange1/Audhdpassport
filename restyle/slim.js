// Strips comments and blank/indent whitespace from the built page, then PROVES nothing changed
// by comparing the parsed code (AST) before and after. Falls back to comment-only if the proof fails.
// usage: node --expose-internals slim.js in.html out.html
const fs=require('fs'),acorn=require('internal/deps/acorn/acorn/dist/acorn');
const html=fs.readFileSync(process.argv[2],'utf8');
const strip=n=>JSON.parse(JSON.stringify(n,(k,v)=>(k==='start'||k==='end'||k==='raw')?undefined:v));
const sameAst=(a,b)=>JSON.stringify(strip(acorn.parse(a,{ecmaVersion:'latest',allowReturnOutsideFunction:true})))===JSON.stringify(strip(acorn.parse(b,{ecmaVersion:'latest',allowReturnOutsideFunction:true})));
function slimJs(code){const cm=[];acorn.parse(code,{ecmaVersion:'latest',allowReturnOutsideFunction:true,onComment:(b,t,s,e)=>cm.push([s,e,b])});
 let out=code;cm.sort((a,b)=>b[0]-a[0]).forEach(([s,e,b])=>{out=out.slice(0,s)+(b?' ':'')+out.slice(e)});
 if(!sameAst(code,out))return code;
 const tight=out.split('\n').map(l=>l.replace(/^[ \t]+/,'').replace(/[ \t]+$/,'')).filter(l=>l.length).join('\n');
 return sameAst(code,tight)?tight:out}
let jsIn=0,jsOut=0,cssIn=0,cssOut=0;
let res=html.replace(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g,(m,a,c)=>{if(c.length<2000)return m;const o=slimJs(c);jsIn+=c.length;jsOut+=o.length;return '<script'+a+'>'+o+'</script>'});
res=res.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(m,a,c)=>{if(/url\(\s*["']?data:[^)]*\/\*/.test(c))return m;const o=c.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').map(l=>l.replace(/^[ \t]+/,'').replace(/[ \t]+$/,'')).filter(l=>l.length).join('\n');cssIn+=c.length;cssOut+=o.length;return '<style'+a+'>'+o+'</style>'});
fs.writeFileSync(process.argv[3],res);
console.log(JSON.stringify({html:[html.length,res.length],js:[jsIn,jsOut],css:[cssIn,cssOut],saved:html.length-res.length}));
