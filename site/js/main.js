// TERRAVIS 홈페이지 공통 스크립트
(function(){
  // 모바일 메뉴
  const menu=document.querySelector('.menu'),nav=document.querySelector('nav.main');
  if(menu&&nav){
    menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open);});
    nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}});
  }

  // 지형 단면도: 분야를 누르면 그 분야 항목만 표시 (홈)
  const stage=document.querySelector('.stage'),fields=[...document.querySelectorAll('button[data-field]')];
  if(stage&&fields.length){
    const pick=k=>{
      if(k)stage.dataset.active=k;else delete stage.dataset.active;
      stage.querySelectorAll('.pt').forEach(p=>p.classList.toggle('on',p.dataset.f===k));
      fields.forEach(b=>b.setAttribute('aria-pressed',b.dataset.field===k));
    };
    // 좁은 화면에서는 이름표가 겹치므로 항상 한 분야를 골라 둔다
    const narrow=matchMedia('(max-width:960px)');
    const reset=()=>pick(narrow.matches?'life':null);
    fields.forEach(b=>b.addEventListener('click',()=>{
      const on=b.getAttribute('aria-pressed')==='true';
      if(on){if(!narrow.matches)pick(null);}else pick(b.dataset.field);
      // 단면도가 화면 밖으로 지나갔으면 다시 보이게 한다
      if(stage.getBoundingClientRect().bottom<innerHeight*.35)stage.scrollIntoView({block:'end'});
    }));
    narrow.addEventListener('change',reset);reset();
  }

  // 평가 유형 탭 (평가항목·절차 페이지)
  const tabs=[...document.querySelectorAll('.tab[role="tab"]')];
  if(tabs.length){
    const show=k=>{
      tabs.forEach(t=>{const on=t.dataset.k===k;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;});
      document.querySelectorAll('.tabpanel').forEach(p=>{p.hidden=p.id!=='panel-'+k;});
    };
    tabs.forEach((t,i)=>{
      t.addEventListener('click',()=>show(t.dataset.k));
      t.addEventListener('keydown',e=>{
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
        const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];n.focus();show(n.dataset.k);
      });
    });
    const fromHash=()=>{const k=location.hash.replace('#','');if(tabs.some(t=>t.dataset.k===k)){show(k);document.getElementById('procedure')?.scrollIntoView();}};
    show(tabs[0].dataset.k);fromHash();addEventListener('hashchange',fromHash);
  }

  // 상담 안내: 메일 주소 복사
  document.querySelectorAll('button.copy[data-copy]').forEach(btn=>{
    const out=btn.closest('.mailbox')?.querySelector('.out');
    const say=msg=>{if(out)out.textContent=msg;};
    btn.addEventListener('click',async()=>{
      const text=btn.dataset.copy;
      try{
        await navigator.clipboard.writeText(text);
        say(`메일 주소(${text})를 복사했습니다.`);
      }catch(err){
        // 클립보드를 쓸 수 없는 브라우저: 주소를 보여 주고 직접 복사하도록 안내
        say(`복사하지 못했습니다. ${text} 주소로 메일을 보내 주세요.`);
      }
    });
  });
})();
