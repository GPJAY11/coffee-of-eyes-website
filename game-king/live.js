/* 愛思咖啡遊戲王即時排行榜：讀取咖啡豆節奏跳躍雲端成績（暱稱會員）。
   game_records 與其他遊戲共用，以 lines=score 且 max_combo=floor(score/10)+1 辨識節奏跳躍。
   分數由前端上傳、未經伺服器驗證；週結算以人工審核為準。 */
(function(){
  var SB_URL='https://pxdzcielkurgzmxpgshn.supabase.co', SB_KEY='sb_publishable_KsNiNYZBBo7MhWx58qu5oA_4CliNd8s';
  function twNow(){var n=new Date();return new Date(n.getTime()+(8*60+n.getTimezoneOffset())*60000);}
  function fmt(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function weekRange(){var tw=twNow();var day=(tw.getDay()+6)%7;var mon=new Date(tw);mon.setDate(tw.getDate()-day);var next=new Date(mon);next.setDate(mon.getDate()+7);return{from:fmt(mon)+'T00:00:00+08:00',to:fmt(next)+'T00:00:00+08:00'};}
  function isJump(r){return r&&r.lines===r.score&&r.max_combo===Math.floor((r.score||0)/10)+1;}
  function aggregate(rows){
    var by={};
    (rows||[]).filter(isJump).forEach(function(r){
      var name=(r.members&&r.members.nickname)||'未命名會員';
      var k=name; /* 以登入名字合併同一人多筆會員紀錄 */
      if(!by[k])by[k]={nickname:name,score:0,date:'',games:0};
      by[k].games++;
      if((r.score||0)>by[k].score){by[k].score=r.score||0;by[k].date=(r.created_at||'').slice(0,10);}
    });
    return Object.keys(by).map(function(k){return by[k];})
      .sort(function(a,b){return b.score-a.score||String(a.date||'').localeCompare(String(b.date||''))||b.games-a.games;}).slice(0,10);
  }
  window.CoeGameKingLive={
    fetchTop10:function(){
      var rg=weekRange();
      var q='game_records?select=score,lines,max_combo,points_earned,member_id,created_at,members(nickname)'
        +'&order=created_at.desc&limit=1000'
        +'&created_at=gte.'+encodeURIComponent(rg.from)
        +'&created_at=lt.'+encodeURIComponent(rg.to);
      var ctrl=('AbortController' in window)?new AbortController():null;
      var timer=ctrl?setTimeout(function(){ctrl.abort();},12000):null;
      return fetch(SB_URL+'/rest/v1/'+q,{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},signal:ctrl?ctrl.signal:undefined,cache:'no-store'})
        .then(function(r){if(timer)clearTimeout(timer);if(!r.ok)throw new Error('live '+r.status);return r.json();})
        .then(function(rows){return{top10:aggregate(rows),updatedAt:new Date(),live:true};});
    }
  };
})();
