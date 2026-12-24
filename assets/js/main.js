document.querySelector('.burger')?.addEventListener('click',()=>document.querySelector('nav').classList.toggle('open'));
// Bean marketing photos are stored as .b64 text for GitHub Pages deployment.
document.querySelectorAll('img.bean-photo[data-b64]').forEach(async img=>{try{const t=await (await fetch(img.dataset.b64)).text();const bin=atob(t.trim());const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);img.src=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));}catch(e){img.alt+='（照片載入失敗）';}});
