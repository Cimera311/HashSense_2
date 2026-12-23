// The same inputs, chart and timeline remain mounted in both layouts.
(() => {
  const byId = id => document.getElementById(id);
  const theme = byId('reinvest-theme');
  const view = byId('ri-view');
  function layout(classic) {
    theme.disabled = classic;
    document.querySelector('.ri-intro').hidden = classic;
    document.querySelector('.ri-brand').hidden = classic;
    view.textContent = classic ? 'New view' : 'Classic view';
    view.hidden = false;
    window.dispatchEvent(new Event('resize'));
  }
  layout(new URLSearchParams(location.search).get('classic') === '1');
  view.onclick = () => {
    layout(!theme.disabled);
    const url = new URL(location.href);
    if (theme.disabled) url.searchParams.set('classic','1');
    else url.searchParams.delete('classic');
    history.replaceState(null,'',url);
  };

  // The legend already names the units. Keep the plot readable on phones.
  if (typeof window.Chart?.register === 'function') {
    Chart.register({
      id: 'hashfarmMobileAxes',
      beforeLayout(chart) {
        if (chart.canvas.id !== 'growthChart') return;
        const compact = chart.width < 540 && !theme.disabled;
        for (const axis of Object.values(chart.scales)) {
          if (axis.axis !== 'y') continue;
          axis.options.title.display = !compact;
          if (compact) {
            axis.options.ticks.font = {size:10};
            axis.options.ticks.padding = 2;
            axis.options.ticks.maxTicksLimit = 6;
          }
        }
        chart.options.plugins.legend.labels.padding = compact ? 9 : 15;
      }
    });
  }
  // The legacy counter repeats cycle 1 for Tuesday starts. There is one
  // result per payout. Number the displayed rows and chart together, leaving
  // the simulation and its returned data untouched.
  if (byId('miner-wars-toggle')) {
    const display = window.updateResultsDisplay;
    window.updateResultsDisplay = function (data) {
      if (!byId('miner-wars-toggle').checked) return display(data);
      const results = data.results.map((row,i) => ({...row,cycleNumber:i+1}));
      const labels = results.map(row => 'Cycle '+row.cycleNumber);
      return display({...data,results,chartData:{...data.chartData,labels}});
    };
  }
  const sidebar = byId('sidebar');
  function syncDrawer() {
    sidebar.inert = !sidebar.classList.contains('open');
    if (!sidebar.inert) byId('ri-close').focus();
    else if (document.activeElement === byId('ri-close')) byId('ri-open').focus();
  }
  syncDrawer();
  new MutationObserver(syncDrawer).observe(sidebar, {attributes:true, attributeFilter:['class']});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !sidebar.inert) closeSidebar();
  });
  document.querySelectorAll('[data-strategy]').forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role','button');
    card.setAttribute('aria-pressed',String(card.classList.contains('selected')));
    card.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    };
  });
  document.querySelectorAll('main label:not([for])').forEach(label => {
    const input=label.parentElement.querySelector('input,select');
    if(input?.id && !label.classList.contains('toggle-switch')) label.htmlFor=input.id;
  });

  // Farm efficiency and hashrate are shared. Each simulation owns its discount model.
  try {
    const farm = JSON.parse(sessionStorage.getItem('hfHubFarm')||localStorage.getItem('hfDemo3'));
    if (Array.isArray(farm) && farm.length>=2 && farm.slice(0,2).every(v=>Number.isFinite(v)&&v>0)) {
      const button=byId('ri-load');
      button.hidden=false;
      button.onclick=()=>{
        byId('farm-total-th').value=farm[0];
        byId('farm-efficiency').value=farm[1];
        updateBaseDiscount();
        byId('ri-message').textContent=farm[0]+' TH · '+farm[1]+' W/TH loaded. Discount settings unchanged.';
      };
    }
  } catch { /* Storage is optional. */ }
  const results=byId('results-section');
  new MutationObserver(()=>{
    byId('ri-results').hidden=results.classList.contains('hidden');
  }).observe(results,{attributes:true,attributeFilter:['class']});
})();
