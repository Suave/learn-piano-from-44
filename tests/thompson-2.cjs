const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const openBook = require('./open-book.cjs');

(async () => {
  const browser = await chromium.launch({ channel:'chrome', args:['--mute-audio'] });
  try {
    const page = await browser.newPage({ viewport:{width:390,height:844}, hasTouch:true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.input = {state:'connected',name:'Test keyboard'};
      Object.defineProperty(navigator, 'requestMIDIAccess', {value:async () => ({inputs:new Map([[1,input]])})});
    });
    await openBook(page, 2);
    await page.evaluate(() => localStorage.setItem('qinyu.primer.v1','{"i":5}'));
    await page.click('#midi');
    await page.tap('#navBtn');
    await page.tap('[data-id="1"]');
    await page.tap('#modes button:nth-child(2)');
    await page.tap('#k62');
    assert.equal(await page.evaluate(() => pos), .5);
    await page.keyboard.press('e');
    assert.equal(await page.evaluate(() => pos), 1);
    await page.evaluate(() => load(6));
    await page.keyboard.press('r');
    assert.equal(await page.getAttribute('.target', 'id'), 'k66');
    await page.keyboard.press('5');
    assert.equal(await page.evaluate(() => pos), 2);

    await page.evaluate(() => load(24));
    await page.tap('#k48');
    await page.tap('#k48');
    await page.tap('#language');
    assert.equal(await page.innerText('#midi'), 'MIDI connected');
    await page.tap('#k55');
    assert.equal(await page.innerText('#message'), 'Also play E');
    assert.equal(await page.evaluate(() => pos), 0);
    await page.evaluate(() => input.onmidimessage({data:[144,52,100]}));
    assert.equal(await page.evaluate(() => pos), 2);
    await page.tap('#language');
    await page.evaluate(async () => {
      setMode(2);
      await play();
      origin=ac.currentTime;
      update();
      hit(48);hit(52);
      if (marks[0]) throw Error('Incomplete chord counted');
      origin=ac.currentTime-.45*spd();
      update();
      if (marks[0]!=='missed') throw Error('Missing chord note not detected');
      stop();
    });
    await page.evaluate(async () => {
      await audioInit();
      const check = (condition,message) => {if (!condition) throw Error('Lesson '+(i+1)+' '+message)};
      for (let j=0;j<34;j++) {
        load(j);
        await $('art').decode();
        setMode(1);
        check(score.count===4 && events.at(-1).t+events.at(-1).d===end,'duration');
        for (const n of events.filter(isNote)) {
          const chord=tones(n);
          check(n.t===pos && document.querySelector('.note.current'),'cursor');
          check(chord.every(p=>$('k'+p.m)?.classList.contains('target')),'target');
          for (const p of chord) hit(p.m);
        }
        check(complete,'follow');
        if (!$('handLabel').hidden) {
          for (const hand of ['L','R']) {
            $('part').value=hand;
            $('part').onchange();
            for (const n of events.filter(isNote)) {
              for (const p of tones(n)) {
                check(p.h===hand,'hand filter');
                hit(p.m);
              }
            }
            check(pos===end && !complete,'partial completion');
          }
        }
        load(j);
        setMode(2);
        await play();
        check(pos===-meter,'count-in');
        for (const n of events.filter(isNote)) {
          origin=ac.currentTime-n.t*spd();
          update();
          for (const p of tones(n)) hit(p.m);
          check(marks[n.t]==='correct','rhythm at '+n.t);
        }
        origin=ac.currentTime-(end+.01)*spd();
        update();
        check(complete,'rhythm');
      }
    });
    await page.reload();
    assert.equal(await page.textContent('#progress'),'已完成 34 / 34');
    assert.equal(await page.isDisabled('#next'),true);
    assert.equal(await page.evaluate(() => localStorage.getItem('qinyu.primer.v1')),'{"i":5}');
    await page.evaluate(() => {load(1);setMode(0);});
    await page.tap('#play');
    await page.waitForFunction(() => running && pos===.5);
    await page.tap('#play');
    await page.tap('#navBtn');
    await page.tap('#import');
    const xml='<score-partwise><part id="p"><measure><attributes><divisions>1</divisions><time><beats>2</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration></note></measure></part></score-partwise>';
    await page.setInputFiles('#file',{name:'test.xml',mimeType:'application/xml',buffer:Buffer.from(xml)});
    await page.waitForFunction(() => score.count===1);
    assert.equal(await page.textContent('#progress'),'已完成 33 / 34');
    await page.tap('#navBtn');
    await page.tap('#import');
    await page.tap('#restore');
    assert.equal(await page.textContent('#progress'),'已完成 34 / 34');
    for (const width of [320,390,701,1024,1280]) {
      await page.setViewportSize({width,height:800});
      await page.evaluate(() => {
        for(let j=0;j<lessons.length;j++) {
          load(j);
          if (document.body.scrollWidth>innerWidth) throw Error('Layout overflow at lesson '+(j+1));
        }
      });
    }
    assert.deepEqual(errors,[]);
    console.log('Book 2: 34 lessons, half beats, black keys, chords, MIDI, touch, progress and import OK');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
