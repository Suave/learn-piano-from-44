import english from './en.mjs';
import buildBook from '../build.mjs';

// Original four-bar drills. Thumb positions count white keys from middle C.
// L/R + fingers form a chord, + joins hands, / halves a beat, :n holds n beats.
const whites = [48,50,52,53,55,57,59,60,62,64,65,67,69,71,72];
function exercise(meter, pattern, left = 0, right = 0, key = 'C') {
  const ev = [];
  let t = 0;
  const bars = pattern.split('|');
  for (const [bar, text] of bars.entries()) {
    for (const token of text.trim().split(/\s+/)) {
      const [group, length] = token.replace('/', ':0.5').split(':');
      const d = Number(length || 1);
      const notes = [];
      for (const hand of group.replace('>', '').split('+')) {
        if (hand === '-') continue;
        if (hand === 'L2@G4') {
          notes.push({h:'L', f:2, m:67, staff:'R'});
          continue;
        }
        const [, h, fingers, sign] = /^([LR])([1-5]+)([#bn]?)$/.exec(hand);
        for (const digit of fingers) {
          const f = Number(digit);
          const white = whites[7 + (h === 'L' ? left - f + 1 : right + f - 1)];
          const change = sign || (key === 'F' && white % 12 === 11 ? 'b' : key === 'G' && white % 12 === 5 ? '#' : '');
          const m = white + (change === '#' ? 1 : change === 'b' ? -1 : 0);
          if (!white || (change === '#' && m !== 66) || (change === 'b' && ![58,70].includes(m))) {
            throw Error('Invalid position in ' + pattern);
          }
          notes.push({h, m, f, ...(sign && {sign})});
        }
      }
      const [first, ...extra] = notes;
      ev.push({t, d, ...(first || {m:0,h:'R'}), ...(extra.length && {extra}), ...(group.startsWith('>') && {accent:true})});
      t += d;
    }
    if (t !== (bar + 1) * meter) throw Error('Incomplete bar in ' + pattern);
  }
  return {meter, count:bars.length, key, ev};
}

const lessons = [
  ['上学的日子','五指复习 · 长短音交替','两手拇指轮流弹中央 C。每小节先弹两个短音，再把第三个音保持两拍，换手时接稳下一拍。',
    exercise(4,'R1 R3 R2:2 | L1 L3 L2:2 | R4 R2 R5:2 | L4 L2 L5:2')],
  ['捉人游戏','二四拍 · 一拍两个音','每拍数“一、和”或“二、和”。横梁连着的两个八分音符各占半拍，把它们均匀地放进同一拍里。',
    exercise(2,'R2/ R3/ R2 | L2/ L3/ L2 | R3 R2/ R3/ | L3 L2/ L3/')],
  ['穿过树林','三四拍 · 在第二拍细分','第一拍轻轻落稳，第二拍分成两个等长的小步，第三拍回到一拍一个音。换手后保持同样的速度。',
    exercise(3,'L4 L3/ L2/ L4 | R4 R3/ R2/ R4 | L3 L2/ L1/ L3 | R3 R2/ R1/ R3')],
  ['长号手','四四拍 · 八分音符接长音','前两拍各弹两下，后两拍只弹一下并保持住。试着把后面的长音数满，再轮到另一只手。',
    exercise(4,'R1/ R2/ R4/ R3/ R1:2 | L1/ L2/ L4/ L3/ L1:2 | R2/ R3/ R5/ R4/ R2:2 | L2/ L3/ L5/ L4/ L2:2')],
  ['噢，苏珊娜','加线旁的 B 和 D','右手拇指在中央 C 左边的 B，左手拇指在中央 C 右边的 D。两手轮换时先抬起上一只手，给拇指留出位置。',
    exercise(4,'R1 R2 R1:2 | L1 L2 L1:2 | R1 R3 R2:2 | L1 L3 L2:2',1,-1)],
  ['十个小印第安人','换手复习 · 跨过中央 C','右手从 B 开始向右走，左手从 D 开始向左走。第二拍有两个音，注意两手换了方向，节奏依然相同。',
    exercise(3,'R1 R2/ R3/ R4 | L1 L2/ L3/ L4 | R4 R3/ R2/ R1 | L4 L3/ L2/ L1',1,-1)],

  ['钟声响了','升记号 · 找到 F♯','升号把 F 升高半音。用右手 4 指弹 F 右边的黑键。每小节第一个音先弹白键，听一听两种音高的差别。',
    exercise(4,'R4 R4# R5:2 | R4 R4# R3:2 | R4 R4# R2:2 | R4 R4# R1:2')],
  ['太阳升起','降记号 · 找到 B♭','降号把 B 降低半音。左手 2 指先弹 B，再移到左边相邻的黑键。手腕向琴里送一点，拇指保持放松。',
    exercise(4,'L2 L2b L3:2 | L2 L2b L4:2 | L2 L2b L5:2 | L2 L2b L1:2')],
  ['芭蕾演员','F 大调 · 调号里的降号','谱号后有一个降号，每个 B 都弹成 B♭。左手从低音 F 到中央 C，2 指对准黑键，第一拍稍重。',
    exercise(3,'L5 L2 L3 | L4 L2 L3 | L3 L2 L1 | L2 L5:2',0,0,'F')],
  ['三只瞎老鼠','G 大调 · 调号里的升号','谱号后的升号提醒你，每个 F 都要升高半音。先把右手 4 指放在 F♯ 上，再练习 4 指和 5 指轮换。',
    exercise(2,'R4 R5 | R4/ R5/ R3 | R2 R4 | R5:2',0,0,'G')],
  ['跳舞的袋鼠','高音 A、B 和 C · 移动右手','右手拇指移到高音 F，小指对准再高一个八度的 C。先找准三根手指的位置，再练习隔一个白键跳过去。',
    exercise(2,'R3 R5 | R4 R2 | R3/ R4/ R5 | R3:2',0,3)],
  ['跟着小队长','模仿节奏 · 高低音区轮换','右手先给出节奏，左手在低八度模仿。两手都放在 F 到 C 的五个白键上，先默读一小节，再动手弹。',
    exercise(4,'R1 R3/ R4/ R2:2 | L5 L3/ L2/ L4:2 | R5 R3/ R2/ R4:2 | L1 L3/ L4/ L2:2',0,3)],
  ['轻轻地划','三拍律动 · 换手接长音','第一拍用一只手轻推，后两拍换另一只手接住。注意每个长音都持续到第三拍结束。',
    exercise(3,'L5 R3:2 | L3 R5:2 | R4 L2:2 | R2 L4:2',0,3)],
  ['健身操','五指伸展 · 反向练习','两手轮流从拇指走向小指，再反向走回来。四个八分音符均分两拍，最后一个音留足两拍。',
    exercise(4,'R1/ R2/ R3/ R4/ R5:2 | L1/ L2/ L3/ L4/ L5:2 | R5/ R4/ R3/ R2/ R1:2 | L5/ L4/ L3/ L2/ L1:2',0,3)],

  ['小夜曲','低音 C、D、E · 左手新位置','左手小指向左移到低音 C，拇指放在低音 G。先认低音谱表第二间的 C，再按相邻白键找到 D 和 E。',
    exercise(3,'L5 L4 L3 | L4 L5:2 | L3 L4 L5 | L3:3',-3)],
  ['风笛手来了','低音五指 · 双手呼应','左手小指在低音 C，右手拇指在中央 C。先在低音区弹出跳进，再用右手在高八度回答。',
    exercise(2,'L5 L2 | R1 R4 | L4/ L3/ L1 | R2/ R3/ R5',-3)],
  ['从前','还原记号 · 黑键回到白键','还原号取消前面的升号或降号。先用同一根手指从黑键移回白键，听清半音，再继续向外走。',
    exercise(4,'R4# R4n R3:2 | L2b L2n L1:2 | R4# R4n R5:2 | L2b L2n L3:2')],
  ['祝愿星','变化音复习 · 听辨半音','第一拍弹白键，第二拍移到黑键，第三拍按还原记号回到白键。比较左右手移动的方向。',
    exercise(3,'R4 R4# R4n | L2 L2b L2n | R3 R4# R4n | L3 L2b L2n')],
  ['爬山','分解和弦 · 依次弹三个音','C、E、G 三个音依次弹响。左手从小指开始，右手从拇指开始。上山和下山时让三个音一样清楚。',
    exercise(3,'L5 L3 L1 | R1 R3 R5 | R5 R3 R1 | L1 L3 L5',-3)],
  ['五月花柱舞','高音区 · 两手同时起音','双手各摆好 F 到 C 的位置。开头两只手一起落键，再由右手独奏两拍。让低音轻一点，听清上面的旋律。',
    exercise(3,'L5+R1 R3 R2 | L4+R2 R4 R3 | L3+R3 R5 R4 | L5+R1:3',0,3)],
  ['捉迷藏','休止与换手 · 听清空拍','第二拍让琴键完全回弹，心里继续数拍。第三拍由另一只手接上。最后一小节两手一起落键。',
    exercise(4,'R5 - L5:2 | L4 - R4:2 | R3 - L3:2 | L5+R1:2 -:2',-3,3)],

  ['黄昏的歌','双音 · 两个手指一起落下','右手先用 1、3 指弹三度，再把手型移到 2、4 指。听两个声音是否同时开始，数完两拍一起放开。',
    exercise(4,'R13:2 R24:2 | R35:2 R24:2 | R13:2 R35:2 | R24:2 R13:2')],
  ['溜冰女孩','G 大调 · 含黑键的双音','把右手 4 指放在 F♯。用 2、4 指同时弹 D 和 F♯，再换到 3、5 指。黑键比白键高，落键时要听齐。',
    exercise(3,'R24:2 R35 | R24:2 R13 | R35 R24 R13 | R24:3',0,0,'G')],
  ['会跳舞的熊','C 大调 · 左手双音','左手 5、3 指弹低音 C 和 E，接着用 4、2 指弹 D 和 F。第一拍稳稳落下，第二拍轻轻回应。',
    exercise(2,'L53 L42 | L31 L42 | L53 L31 | L53:2',-3)],
  ['《自新大陆》交响曲主题','C 大调 · 固定低音和弦','左手用 5、3、1 指同时弹低音 C、E、G。每小节回到同一个手型，再由右手弹一个两拍的长音。',
    exercise(4,'L531:2 R2:2 | L531:2 R4:2 | L531:2 R3:2 | L531:2 R1:2',-3)],
  ['跳到我朋友的身边','F 大调 · 和弦与单音','左手 5、3、1 指同时弹 F、A、C。右手从高音 F 开始，4 指放在 B♭ 上。左手和弦弹一拍就放开。',
    exercise(3,'L531 R2 R4 | L531 R3 R5 | L531 R4 R3 | L531 R1:2',0,3,'F')],
  ['伦敦桥要塌了','G 大调 · 固定低音和弦','左手小指在低音 G，拇指在中央 C 右边的 D。把 G、B、D 一起弹响后再换右手，留心调号里的 F♯。',
    exercise(4,'L531:2 R4 R5 | L531:2 R3 R4 | L531:2 R5 R3 | L531:2 R5:2',1,0,'G')],
  ['巨人的脚步','双手交叉 · 左手越过右手','右手留在中央 C 附近。左手弹完低音后，从右手上方越过，用 2 指弹高音 G，再沿原路回来。注意看谱上的左手标记。',
    exercise(4,'L5 R1 L2@G4:2 | L5 R2 L2@G4:2 | L5 R3 L2@G4:2 | L5 R1 L5:2',-3)],
  ['稻草堆中的火鸡','双音复习 · 分开再合起','先把双音拆成两个八分音符，再用相同的两根手指一起弹。左右手交换时，把手型提前摆好。',
    exercise(2,'R1/ R3/ R13 | L5/ L3/ L53 | R3/ R5/ R35 | L3/ L1/ L31',-3)],
  ['印第安鼓','重音记号 · 强拍移位','看到尖角形的重音记号，给这一拍多一点重量，随即放松。前两小节重音在第一拍，后两小节移到第三拍。',
    exercise(4,'>L5 L5 R1 R1 | >R1 R1 L5 L5 | L5 L5 >R1 R1 | R1 R1 >L5 L5',-3)],

  ['优美而低回','视奏 · 三拍长音','读谱时先看每小节的第一个音。用三拍的时间听两只手的声音慢慢减弱，同时准备好下一组手指。',
    exercise(3,'L5+R3:3 | L4+R4:3 | L3+R5:3 | L5+R3:3',-3)],
  ['前奏曲','视奏 · 分解与柱式和弦','左手把三个音依次弹出，右手把同一组音在高八度合起来弹。换手前，先在键盘上找到全部三个音。',
    exercise(4,'L5 L3 L1 - | R135:4 | L1 L3 L5 - | R135:4',-3)],
  ['问候','视奏 · 双手问答','第一拍两手同时开始，后两拍只弹一只手。先分手练习，合起来时留意每小节由哪只手接着弹。',
    exercise(3,'L5+R1 R2 R4 | L4+R2 L3 L1 | L3+R3 R5 R4 | L5+R1:3',-3)],
  ['乐队在演奏','综合视奏 · 合奏与重音','先听示范，找到标有重音的第一拍。左手弹双音，右手同时弹单音。最后一小节两个声部一起保持四拍。',
    exercise(4,'>L53+R1 R2/ R3/ R4:2 | >L42+R2 R4/ R3/ R2:2 | >L31+R3 R4/ R5/ R3:2 | >L53+R1:4',-3)]
];

export default function build(book, assets) {
  return buildBook(book, assets, {
    english, firstSample:48, lastSample:72, lessons,
    stages:[[0,'八分音符','Eighth notes'],[6,'黑键与调号','Key signatures'],[14,'扩展音域','Wider range'],[21,'双音与和弦','Intervals and chords'],[30,'综合视奏','Sight-reading']],
    publisher:'3et1gzbmn6ymp'
  });
}
