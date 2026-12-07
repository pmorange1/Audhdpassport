/* ---- Today: one Letters slot (audit 4, change 4) -------------------------------
   Today shows at most one story card at a time. The day's chapter (or campfire, roadside
   note or Story focus prompt, whichever chCards offers) sits at the top of Letters & notes;
   everything else waits behind the drawer's "more" row until you open it. On a day a book
   finishes, the book recap is the story card, so the chapter waits inside the drawer; a Story
   focus offer that arrives with a chapter waits there too.
   Five-minute mode keeps Today story-free, as before. */
function tsMore(nd,c){
 // Put the featured card at the head of the drawer and turn its header into the "more" row.
 if(!nd)return'<div class="tnotes tslot" data-testid="today-notes"><div class="tnotes-f" data-testid="today-story">'+c+'</div></div>';
 var n=0,m=nd.match(/data-testid="today-notes-count">(\d+)/);if(m)n=+m[1];
 return nd.replace(/^<div class="tnotes([^"]*)" data-testid="today-notes">/,function(_,cls){return'<div class="tnotes tslot'+cls+'" data-testid="today-notes"><div class="tnotes-f" data-testid="today-story">'+c+'</div>'})
  .replace(/(<span class="tnotes-t"><b>)Letters (?:&amp;|&) notes(<\/b><small>)/,function(_,a,b){return a+n+' more letter'+(n===1?'':'s')+' & note'+(n===1?'':'s')+b})}
function tsInto(nd,c){
 // No featured slot today: the card joins the drawer and the count goes up by one.
 if(!nd)return _ndWrap(c,1).replace("<small>From the road</small>","<small>A new chapter</small>");
 return nd.replace('<div class="tnotes-b">','<div class="tnotes-b">'+c).replace(/(data-testid="today-notes-count">)(\d+)/,function(_,a,n){return a+(+n+1)})}
(function(){
 var _vT=vToday;
 vToday=function(){var o=_vT();if(S.fiveMin)return o;var c="";try{c=chCards()}catch(e){}if(!c)return o;
  var nd="";if(!S.focusMode){try{nd=notesDrawer()}catch(e){}}
  // chCards can put a Story focus offer in front of the chapter; the chapter keeps the slot and the offer waits in the drawer.
  var fo="",j=c.indexOf('<div class="vgoal',1);if(/^<div class="vgoal[^>]*data-testid="today-story-focus"/.test(c)&&j>0){fo=c.slice(0,j);c=c.slice(j)}
  var base=fo?tsInto(nd,fo):nd,recap=/class="bkr fresh/.test(o),slot=recap?tsInto(base,c):tsMore(base,c);
  if(nd&&o.indexOf(nd)>=0)return o.replace(nd,function(){return slot});
  var marks=['<div class="tth">','<div class="tfoot">'];for(var k=0;k<marks.length;k++){var ix=o.indexOf(marks[k]);if(ix>=0)return o.slice(0,ix)+slot+o.slice(ix)}return o+slot};
})();
