const works = [
  [
    "papers/factor-models.webp",
    "中国股票多因子收益预测中的序列模型与截面模型比较：IC 稳定性、损失函数效应与因子归因",
    "Sequential versus Cross-Sectional Models for Multi-Factor Return Prediction in Chinese Equities: IC Stability, Loss Function Effects, and Factor Attribution"
  ],
  [
    "papers/sparse-feedback.webp",
    "跨域节点分类中的可审计稀疏反馈部署：双参考危害与迁移边界",
    "Auditable Sparse-Feedback Deployment for Cross-Domain Node Classification: Dual-Reference Harm and Transfer Boundaries"
  ],
  [
    "papers/stein-risk.webp",
    "自适应图平滑参数选择中的完整 Stein 风险",
    "Complete Stein Risk for Parameter Selection in Adaptive Graph Smoothing"
  ],
  [
    "papers/ghboost.webp",
    "基于波动率模型的提升方法：用于密度与尾部风险预测的梯度提升 Hermite 修正",
    "Boosting from a Volatility Model: Gradient-Boosted Hermite Corrections for Density and Tail-Risk Forecasting"
  ],
  [
    "papers/mirse.webp",
    "MIRSE：太阳极紫外光谱辐照度的多模态重建",
    "MIRSE: Multimodal Irradiance Reconstruction for the Solar Extreme Ultraviolet Spectrum"
  ]
];
const venues = ['BDCIA · 4th','KAIS','SIVP','GHBoost','MIRSE'];
const states = [['已录用','Accepted'],['审稿中','Under review'],['同行评审中','Peer review'],['未投稿','Not submitted']];
const $ = selector => document.querySelector(selector);
const sections = [...document.querySelectorAll('section')];
const labels = [...document.querySelectorAll('[data-en]')];
for (const el of labels) el.dataset.zh = el.textContent;
let english = document.documentElement.lang === 'en';
let expanded = false;
const dialog = $('dialog');
new ResizeObserver(()=>{
  const aside = $('aside');
  document.body.style.setProperty('--profile-bottom', (aside.offsetTop+aside.offsetHeight)+'px');
}).observe($('aside'));
function item([file,zh,en], i){
  const title = english ? en : zh;
  const button = document.createElement('button');
  button.className = 'paper';
  const status = states[Math.min(i,3)][Number(english)];
  button.innerHTML = '<img alt="" src="assets/'+file+'"><span><strong>'+title+'</strong><small>'+venues[i]+'<em>'+status+'</em></small></span>';
  button.onclick = () => {
    $('dialog h3').textContent = title;
    $('dialog img').src = 'assets/'+file;
    $('dialog img').alt = title;
    dialog.showModal();
  };
  return button;
}
function papers(){
  $('#list').replaceChildren(...works.slice(0,expanded?5:3).map(item));
  $('#more').textContent = expanded ? (english?'Show less ↑':'收起 ↑') : (english?'All papers (5) ↓':'查看全部论文（5）↓');
  $('#more').setAttribute('aria-expanded',expanded);
}
function highlight(){
  const active = sections.filter(s=>s.getBoundingClientRect().top<=130).pop() || sections[0];
  for(const a of $('nav').children) a.classList.toggle('active',a.hash==='#'+active.id);
}
function render(){
  document.documentElement.lang = english?'en':'zh-CN';
  $('#lang').textContent = english?'中文':'EN';
  for (const el of labels) el.textContent = english?el.dataset.en:el.dataset.zh;
  const name = $('h1').textContent;
  $('#footer-name').textContent = name;
  document.title = name + ' · huanghx.dev';
  $('nav').replaceChildren(...sections.map(s=>{
    const a = document.createElement('a');
    a.href = '#'+s.id;
    a.textContent = english ? s.id[0].toUpperCase()+s.id.slice(1) : s.querySelector('h2').dataset.zh;
    return a;
  }));
  papers();
  highlight();
}
$('#lang').onclick = ()=>{english=!english;render()};
$('#more').onclick = ()=>{expanded=!expanded;papers()};
$('#pet').setAttribute('aria-pressed','true');
$('#pet').onclick = ()=>$('#pet').setAttribute('aria-pressed',!document.body.classList.toggle('quiet'));
dialog.onclick = e=>{if(e.target===dialog) dialog.close()};
window.addEventListener('scroll',highlight,{passive:true});
render();
