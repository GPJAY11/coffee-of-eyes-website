(function(){
var box=document.getElementById('kb100List');if(!box)return;
var search=document.getElementById('kb100Search'),cats=document.getElementById('kb100Cats'),count=document.getElementById('kb100Count');
var data=[],active='全部';
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function paras(s){return String(s||'').split(/\n+/).filter(Boolean).map(function(p){return '<p>'+esc(p)+'</p>';}).join('');}
function render(){
 var q=(search.value||'').trim().toLowerCase();
 var list=data.filter(function(x){
   if(active!=='全部'&&x.cat!==active)return false;
   if(!q)return true;
   return (x.id+' '+x.cat+' '+x.title+' '+x.kw+' '+x.short+' '+x.answer).toLowerCase().indexOf(q)>-1;
 });
 count.textContent='顯示 '+list.length+' / 100 篇'+(active!=='全部'?'｜'+active:'')+(q?'｜搜尋「'+search.value.trim()+'」':'');
 if(!list.length){box.innerHTML='<p class="kb100-empty">找不到符合的問答，換個關鍵字試試，或到 LINE 問老闆。</p>';return;}
 box.innerHTML=list.map(function(x){
   var body;
   if(x.answer){
     body=paras(x.answer)
       +(x.steps?'<div class="kb100-steps"><strong>實作建議</strong>'+paras(x.steps)+'</div>':'')
       +(x.related?'<p class="kb100-related">相關問答：'+esc(x.related)+'</p>':'');
   }else{
     body='<p>這篇問答即將上架，敬請期待。想先了解，歡迎到 LINE 問老闆。</p>';
   }
   return '<details class="kb100-item" id="'+esc(x.id)+'"><summary><span class="kb100-no">'+esc(x.id.replace('COE-KB-',''))+'</span><span class="kb100-q">'+esc(x.title)+'</span><span class="kb100-tag">'+esc(x.label)+'</span></summary><div class="kb100-a"><p class="kb100-cat">'+esc(x.cat)+'</p>'+body+'</div></details>';
 }).join('');
}
fetch('data/knowledge-100.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(d){
 data=d;
 var seen=['全部'];d.forEach(function(x){if(seen.indexOf(x.cat)<0)seen.push(x.cat);});
 cats.innerHTML=seen.map(function(c){return '<button type="button" class="kb100-chip'+(c==='全部'?' on':'')+'" data-cat="'+esc(c)+'">'+esc(c.replace(/^[A-J]\.\s*/,''))+'</button>';}).join('');
 cats.addEventListener('click',function(e){
   var b=e.target.closest('[data-cat]');if(!b)return;
   active=b.getAttribute('data-cat');
   cats.querySelectorAll('.kb100-chip').forEach(function(x){x.classList.toggle('on',x===b);});
   render();
 });
 search.addEventListener('input',render);
 render();
 var h=location.hash.replace('#','');
 if(h){var el=document.getElementById(h);if(el){el.open=true;el.scrollIntoView();}}
}).catch(function(){
 count.textContent='問答載入失敗，請重新整理頁面。';
});
})();
