// TERRAVIS 홈페이지 공통 스크립트
(function(){
  // 모바일 메뉴
  const menu=document.querySelector('.menu'),nav=document.querySelector('nav.main');
  if(menu&&nav){
    menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open);});
    nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}});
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

  // 상담 신청 양식: Web3Forms로 전송해 담당자 이메일로 전달
  const form=document.querySelector('form.inq');
  if(form){
    const out=form.querySelector('.out'),btn=form.querySelector('button[type="submit"]');
    const say=(msg,err)=>{out.textContent=msg;out.classList.toggle('err',!!err);};
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const name=form.querySelector('#q-name').value.trim(),
            contact=form.querySelector('#q-contact').value.trim(),
            agree=form.querySelector('#q-agree').checked;
      if(!name||!contact){say('성함(회사명)과 연락처를 입력해 주세요.',true);return;}
      if(!agree){say('개인정보 수집·이용 및 처리 위탁에 동의해 주세요.',true);return;}
      const data=Object.fromEntries(new FormData(form));
      data.subject=`[테라비스 홈페이지] 상담 신청 – ${name}`;
      if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))data.email=contact; // 답장 주소
      btn.disabled=true;const label=btn.textContent;btn.textContent='보내는 중…';say('');
      try{
        const res=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
        const json=await res.json().catch(()=>({}));
        if(res.ok&&json.success){
          form.reset();
          say(`${name} 님, 상담 신청이 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.`);
        }else{
          say('전송하지 못했습니다. 잠시 후 다시 시도하시거나 terravis2026@naver.com으로 보내 주세요.',true);
        }
      }catch(err){
        say('네트워크 문제로 전송하지 못했습니다. 잠시 후 다시 시도하시거나 terravis2026@naver.com으로 보내 주세요.',true);
      }finally{
        btn.disabled=false;btn.textContent=label;
      }
    });
  }
})();
