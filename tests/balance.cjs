const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + require('node:path').resolve(__dirname, '../index.html'));
  await page.click('#btn-start');
  await page.waitForTimeout(500);
  const report = await page.evaluate(() => {
    G.state = 'shop';
    const curve = [1,8,10,11,20,21,30,31,40,50].map(wave => ({wave,hp:enemyHpScale(wave),damage:enemyDamageScale(wave),boss:BOSS_BASE_HP*bossHpScale(wave)}));
    const fixed = [];
    // 固定构筑理论单体DPS，仅作曲线基准；不计穿透、DoT、分裂和走位损失。
    for (const [wave,tier,mult] of [[1,1,1],[10,4,1.15**2],[20,7,1.15**4],[30,10,1.15**6],[40,12,1.15**8]]) {
      const ids = wave === 1 ? ['pistol'] : ['pistol','smg','shotgun','sniper','laser','rocket'];
      let dps=0;
      for (const id of ids) {
        const st=weaponStats({id,tier});
        let pellets=WEAPONS[id].pellets;
        if(id==='shotgun') pellets+=Math.min(10,Math.floor((tier-1)/2));
        dps+=st.dmg*pellets*mult*(wave===1?1:1.5)/st.cd;
      }
      fixed.push({wave,tier,dps:Math.round(dps),bossSeconds:Math.round(BOSS_BASE_HP*bossHpScale(wave)/dps*10)/10});
    }
    G.wave=30; G.player=newPlayer(); G.state='play'; G.gameTime=0;
    G.enemies=[]; spawnBoss();
    const bosses=G.enemies.filter(e=>e.isBoss);
    const bossHP=bosses.reduce((s,e)=>s+e.hp,0);
    for(const e of bosses) damageEnemy(e,e.hp*2);
    update(1/120);
    const victoryState=G.state;
    document.getElementById('btn-endless').click();
    const endlessShop=G.state==='shop' && G.endless;
    closeShop(); startWave();
    const nextWave=G.wave;
    G.player.armor=20; G.player.hp=100; G.player.hurtCd=0;
    hurtPlayer(25); hurtPlayer(25);
    const hurtHP=G.player.hp;
    G.enemies=[]; G.wave=40; spawnBoss();
    const endlessBosses=G.enemies.filter(e=>e.isBoss).length;
    const dead={dead:true,def:{},hp:0}; damageEnemy(dead,20);
    G.wave=1; G.endless=false; G.state='shop';
    return {curve,fixed,bossHP,victoryState,endlessShop,nextWave,hurtHP,endlessBosses,deadHP:dead.hp};
  });
  assert.ok(Math.abs(report.bossHP-360000)<0.001);
  assert.equal(report.victoryState,'over');
  assert.equal(report.endlessShop,true);
  assert.equal(report.nextWave,31);
  assert.equal(report.hurtHP,90);
  assert.equal(report.endlessBosses,2);
  assert.equal(report.deadHP,0);
  await page.evaluate(() => { startGame(); G.player.maxHp=G.player.hp=100000; G.player.weapons=Object.keys(WEAPONS).slice(0,6).map(id=>({id,tier:12,cd:0,angle:0})); G.wave=25; });
  await page.waitForTimeout(3500);
  await page.screenshot({path:'/tmp/2dbrotato-review.png'});
  const stress = await page.evaluate(() => {
    G.state='play'; G.wave=40; G.waveTimer=30;
    G.player.weapons=['flame','chain','molotov','frost','rocket','smg'].map(id=>({id,tier:20,cd:0,angle:0}));
    G.enemies=[]; spawnBoss();
    for(let i=0;i<1200 && G.state==='play';i++) update(1/120);
    render();
    return {particles:G.particles.length,texts:G.texts.length,finite:Number.isFinite(G.player.hp),voices};
  });
  assert.ok(stress.particles<=900 && stress.texts<=100 && stress.finite && stress.voices<=64);
  assert.ok(report.curve.find(x=>x.wave===21).hp/report.curve.find(x=>x.wave===20).hp<1.1);
  assert.ok(report.fixed.find(x=>x.wave===40).bossSeconds>report.fixed.find(x=>x.wave===30).bossSeconds);
  console.log('Stress:', stress);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(report,null,2));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
