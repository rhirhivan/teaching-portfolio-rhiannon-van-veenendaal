(()=>{
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav=document.querySelector('#site-nav');
  const progress=document.querySelector('#scroll-progress');
  const menuToggle=document.querySelector('#menu-toggle');
  const menu=document.querySelector('#main-menu');
  let ticking=false;
  const updateScroll=()=>{
    const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    if(progress)progress.style.width=`${Math.min(100,Math.max(0,window.scrollY/max*100))}%`;
    nav?.classList.toggle('scrolled',window.scrollY>30);
    ticking=false;
  };
  window.addEventListener('scroll',()=>{if(!ticking){window.requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});
  window.addEventListener('resize',updateScroll);updateScroll();

  if(menuToggle&&menu){
    const closeMenu=()=>{menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open navigation');menu.classList.remove('open');};
    menuToggle.addEventListener('click',()=>{
      const willOpen=menuToggle.getAttribute('aria-expanded')!=='true';
      menuToggle.setAttribute('aria-expanded',String(willOpen));
      menuToggle.setAttribute('aria-label',willOpen?'Close navigation':'Open navigation');
      menu.classList.toggle('open',willOpen);
    });
    menu.addEventListener('click',evt=>{if(evt.target.closest('a'))closeMenu();});
    window.addEventListener('keydown',evt=>{if(evt.key==='Escape'&&menu.classList.contains('open')){closeMenu();menuToggle.focus();}});
    window.addEventListener('resize',()=>{if(window.innerWidth>880)closeMenu();});
  }
  // Animated reveals remain visible when JavaScript is unavailable or reduced motion is enabled.
  const reveals=[...document.querySelectorAll('[data-reveal]')];
  if(!reduced&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver((entries)=>{
      for(const item of entries){if(item.isIntersecting){item.target.classList.add('in-view');observer.unobserve(item.target);}}
    },{rootMargin:'0px 0px -40px 0px',threshold:0.06});
    reveals.forEach(el=>observer.observe(el));
  } else reveals.forEach(el=>el.classList.add('in-view'));

  // Small physical-depth effect only for fine-pointer devices; disabled for reduced motion.
  const portrait=document.querySelector('#portrait-panel');
  const visual=document.querySelector('.hero-visual');
  if(portrait&&visual&&!reduced&&window.matchMedia('(pointer:fine)').matches){
    visual.addEventListener('pointermove',(event)=>{
      const rect=visual.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5;
      const y=(event.clientY-rect.top)/rect.height-.5;
      portrait.style.transform=`rotateY(${(x*5).toFixed(2)}deg) rotateX(${(-y*5).toFixed(2)}deg)`;
    });
    visual.addEventListener('pointerleave',()=>{portrait.style.transform='';});
  }

  const methodMap={
    discover:{step:'STEP 01 / DISCOVER',title:'Begin with a question.',description:'Bring a real problem into the room. Invite students to notice patterns, share what they know and explain their first ideas.',from:'OBSERVE',to:'QUESTION',outcome:'curiosity + prior knowledge'},
    investigate:{step:'STEP 02 / INVESTIGATE',title:'Make the thinking visible.',description:'Break down the task, test a hypothesis and talk through the reasoning. Scaffold where it helps, then give students room to experiment.',from:'TEST',to:'EXPLAIN',outcome:'reasoning + purposeful feedback'},
    create:{step:'STEP 03 / CREATE',title:'Turn understanding into something.',description:'Apply the concept in a real design or coding challenge. Debug, refine and reflect on the choices that made the solution work.',from:'BUILD',to:'REFINE',outcome:'confidence + independent thinking'}
  };
  const tabs=[...document.querySelectorAll('.method-tab')];
  const panel=document.querySelector('#method-panel');
  const switchMethod=(tab,focus=false)=>{
    const data=methodMap[tab.dataset.method];if(!data)return;
    tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.setAttribute('tabindex',active?'0':'-1');t.classList.toggle('active',active);});
    if(panel)panel.setAttribute('aria-labelledby',tab.id);
    document.querySelector('#method-step').textContent=data.step;
    document.querySelector('#method-title').textContent=data.title;
    document.querySelector('#method-description').textContent=data.description;
    document.querySelector('#method-outcome').textContent=data.outcome;
    const labels=document.querySelectorAll('#method-visual>span');
    if(labels.length===2){labels[0].textContent=data.from;labels[1].textContent=data.to;}
    if(focus)tab.focus();
  };
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>switchMethod(tab));
    tab.addEventListener('keydown',evt=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(evt.key))return;
      evt.preventDefault();const next=evt.key==='Home'?0:evt.key==='End'?tabs.length-1:(index+(evt.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      switchMethod(tabs[next],true);
    });
  });

  const answers=[...document.querySelectorAll('.answer')];
  const feedback=document.querySelector('#challenge-feedback');
  const reset=document.querySelector('#reset-challenge');
  const chooseAnswer=(selected)=>{
    const correct=selected.dataset.correct==='true';
    answers.forEach(answer=>{
      const isSelected=answer===selected;
      answer.classList.toggle('selected',isSelected&&correct);
      answer.classList.toggle('wrong',isSelected&&!correct);
      answer.setAttribute('aria-pressed',String(isSelected));
    });
    feedback.classList.remove('success','error');
    feedback.classList.add(correct?'success':'error');
    feedback.innerHTML=correct?'<span class="feedback-indicator" aria-hidden="true">✓</span><span>Exactly. &lt;h1&gt; creates a visible heading. Try the other options too to see why they don’t work.</span>':'<span class="feedback-indicator" aria-hidden="true">↺</span><span>Good hypothesis. That tag doesn’t create a page heading. Try another option, and think about what each HTML tag is for.</span>';
  };
  answers.forEach(answer=>{answer.setAttribute('aria-pressed','false');answer.addEventListener('click',()=>chooseAnswer(answer));});
  reset?.addEventListener('click',()=>{
    answers.forEach(a=>{a.classList.remove('selected','wrong');a.setAttribute('aria-pressed','false');});
    feedback.className='challenge-feedback';feedback.innerHTML='<span class="feedback-indicator" aria-hidden="true">○</span><span>Choose an answer to test your thinking.</span>';
    answers[0]?.focus();
  });

  const anchorLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')];
  const observedSections=anchorLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if('IntersectionObserver' in window&&observedSections.length){
    const navObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting)anchorLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));});
    },{rootMargin:'-28% 0px -60% 0px',threshold:0});
    observedSections.forEach(el=>navObserver.observe(el));
  }
})();
