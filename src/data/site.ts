/** 个人主页的示例资料。发布前换成自己的署名、邮箱、近况和文字。 */
export const site = {
  owner: 'Aster',
  email: 'hello@aster.studio',
  intro: ['我做设计，也写代码。', '这里收着我的小作品、散步时的随想和喜欢的声音。'],
  about: [
    '我喜欢带着相机乱走。出门前不挑目的地，到了路口，就往光线好看的那一边拐。翻开相册，里面最多的是窗户、影子，还有半截路牌。',
    '这些东西有时也会跑进网页里。比如傍晚的天色，适合拿来画一张封面；拆开一包零食的那声脆响，让我想试试在屏幕上撕开一个卡包。',
  ],
  invitation: '最近拍到了什么喜欢的画面？我很想听听照片背后的故事。不知道从哪儿写起，就刮开一张小票吧。',
  // 只填写本人的主页地址；没有配置时不显示社交栏。
  socials: [] as { label: string; href: string }[],
};

// 刮开小票后，也可以把这一句带到邮件主题里。
export const letterTopics = [
  '最近一次绕远路，看见了什么？',
  '你会把哪首歌留给黄昏？',
  '相册里，哪张照片你舍不得删？',
  '今天，什么小事让你笑了？',
  '如果寄一张明信片，你会画什么？',
  '你最想留住哪一种声音？',
];

export const sections = [
  { id: 'hero', label: '首页', hint: 'Home', keywords: '回到顶部 主页 手绘 涂鸦' },
  { id: 'about', label: '关于我', hint: 'About', keywords: '导航 小伙伴 近况 最近 介绍 在读 摄影 挂单架 旋转衣架' },
  { id: 'work', label: '小作品', hint: 'Sketchbook', keywords: 'work 作品集 画册 文件夹 练习' },
  { id: 'notes', label: '随手记', hint: 'Pocket notes', keywords: '卡包 拆卡 抽卡 日记 随笔 文章' },
  { id: 'records', label: '唱片架', hint: 'On rotation', keywords: 'music cd 在听 音乐 专辑 光盘' },
  { id: 'stamps', label: '集邮册', hint: 'Field post', keywords: '邮票 手绘 插画 散步 收集' },
  { id: 'contact', label: '写信给我', hint: 'Contact', keywords: 'email 邮箱 联系我 刮刮乐 打印 小票 话题' },
];

export interface Activity {
  label: string;
  title: string;
  status: string;
  type: 'note' | 'project' | 'section';
  target: string;
}

// 挂单使用随记、作品或页面区块的 id，点最前面的一张就可以打开。
export const nowList: Activity[] = [
  { label: '在做', title: '给小站做一个闪卡包', status: 'IN PLAY', type: 'section', target: 'pack' },
  { label: '在读', title: '原研哉的《设计中的设计》', status: 'READING', type: 'note', target: 'white' },
  { label: '在听', title: '雨声、氛围电子与城市爵士', status: 'ON AIR', type: 'section', target: 'records' },
  { label: '在拍', title: '下午四点的窗户', status: 'SNAP!', type: 'note', target: 'window' },
  { label: '在画', title: '落日航线明信片', status: 'SKETCH', type: 'project', target: 'paperplanes' },
  { label: '在试', title: '流光结的三种形态', status: 'IN TEST', type: 'project', target: 'knot' },
  { label: '在写', title: '月亮跟我回家', status: 'ON PAPER', type: 'note', target: 'moon' },
  { label: '在想', title: '一个舍不得删的按钮', status: 'KEEP IT!', type: 'note', target: 'undo' },
  { label: '在听', title: '耳机外面的雨声', status: 'REPLAY', type: 'note', target: 'rain' },
  { label: '在画', title: '风筝与圆的海报练习', status: 'DRAFT', type: 'project', target: 'kite' },
];

export type ArtStyle = 'orb' | 'wave' | 'grid' | 'sunset' | 'circle' | 'terminal';

export interface Project {
  id: string;
  title: string;
  category: string;
  art: ArtStyle;
  summary: string;
  description: string;
  link?: { target: string; label: string };
}

// 交互作品可以直接在本站体验，视觉练习则展示画面和创作想法。
export const projects: Project[] = [
  {
    id: 'knot',
    title: '会变形的结',
    category: '交互实验',
    art: 'orb',
    summary: '如果把一根发光的线打个结，再慢慢松开，会变成什么？',
    description:
      '首页的雕塑有三种形状：结、环和花。我最喜欢从结变成花的那一小段，线条还没舒展开，已经能看见花瓣了。试试把它转到侧面，再点一下。',
    link: { target: 'hero', label: '转一转雕塑' },
  },
  {
    id: 'tidal',
    title: '声音的封面',
    category: '交互实验',
    art: 'wave',
    summary: '给一天里不同的声音各做一只透明唱片盒。',
    description:
      '我想念在架子上翻唱片的动作。先看到一排窄窄的侧边，挑出一张，掀开透明盖子，光就顺着碟面跑了一圈。这里的七张封套，画的是我听这些声音时脑海里的颜色。',
    link: { target: 'records', label: '去翻唱片' },
  },
  {
    id: 'monolith',
    title: '方块的三面',
    category: '图形练习',
    art: 'grid',
    summary: '用同一种蓝色，画出一个有重量的方块。',
    description:
      '画完第一个立方体，我又在旁边画了一个小的，只留轮廓。同样的角度，一个像要沉进纸里，一个像刚刚浮起来。让它们挨近一点，两个方块就有了前后。',
  },
  {
    id: 'paperplanes',
    title: '落日航线',
    category: '图形练习',
    art: 'sunset',
    summary: '一张画给傍晚的明信片。',
    description:
      '我把山和太阳画得很大，纸飞机只剩一个小白点。后来补了一段弯弯的虚线，才觉得它真的飞过这里。线的另一头留在画面外，刚好可以接着想它从哪里来。',
  },
  {
    id: 'kite',
    title: '风筝与圆',
    category: '图形练习',
    art: 'circle',
    summary: '风看不见，怎么把它画进一张海报？',
    description:
      '先把圆放在正中间，很安静。再试着让它偏向右上角，挨着一只小小的纸鸢，左边只留几个字。那块空白像是突然有风吹过来了。',
  },
  {
    id: 'pocket',
    title: '口袋里的卡包',
    category: '交互实验',
    art: 'terminal',
    summary: '把随机读一篇随笔，做成拆一包闪卡的手感。',
    description:
      '撕开包装到看清卡面，中间有很短的一刻，什么都有可能。于是我让封条跟着手指移动，撕开后，包装碎成一片像素，又在眼前拼成卡背。翻开它，里面藏着一段随手记。',
    link: { target: 'pack', label: '去拆一包' },
  },
];

export interface Note {
  id: string;
  title: string;
  category: string;
  stamp: 'camera' | 'book' | 'rain' | 'pen' | 'moon';
  paragraphs: string[];
}

export const notes: Note[] = [
  {
    id: 'window',
    title: '下午四点的窗户',
    category: '散步',
    stamp: 'camera',
    paragraphs: [
      '路过一栋老楼，整面灰墙上只有一扇窗户亮得像一块橘子糖。我站在马路对面，等窗子里的人走出来。',
      '等了一会儿，橘色从这扇窗移到了隔壁。原来是对面大楼的玻璃反光。最后拍下来的照片里，两扇窗各分到了一半。',
    ],
  },
  {
    id: 'white',
    title: '书页旁边的空地',
    category: '读书',
    stamp: 'book',
    paragraphs: [
      '翻《设计中的设计》时，我先注意到的是页边的空白。拇指压在那里，刚好不会盖住一个字。',
      '以前排版，总觉得留白是给眼睛休息的。今天才发现，它还给拿书的手留了一个位置。',
    ],
  },
  {
    id: 'rain',
    title: '把耳机摘下来',
    category: '声音',
    stamp: 'rain',
    paragraphs: [
      '一边听雨声写东西，一边觉得今天的白噪音做得真好。雨点忽远忽近，偶尔还有车轮压过水坑的声音。',
      '摘下耳机，雨还在下。原来播放早就停了。',
    ],
  },
  {
    id: 'undo',
    title: '一个舍不得删的按钮',
    category: '做网站',
    stamp: 'pen',
    paragraphs: [
      '文件夹里的东西明明都列在旁边了，为什么还要有一个能把它合上的按钮？',
      '我试着删掉它。点开一张图，读完，再退回列表，手指还是会去按一下那个文件夹。就像读完书想合上封面。好吧，留着。',
    ],
  },
  {
    id: 'moon',
    title: '月亮跟我回家',
    category: '散步',
    stamp: 'moon',
    paragraphs: [
      '晚上的公交车很空。月亮在车窗左上角，过一座桥，被灯柱切走好几次，每次又回到原来的位置。',
      '快到站的时候车拐了个大弯。坐在另一边的小朋友忽然指着窗外喊，妈妈，月亮！',
    ],
  },
];

// 原创概念封套和聆听札记，不是可播放的曲目。
export interface Edition {
  title: string;
  genre: string;
  cover: 'dawn' | 'glass' | 'blue' | 'glow' | 'rain' | 'night' | 'halo';
  note: string;
}

export const editions: Edition[] = [
  {
    title: 'Daybreak',
    genre: '氛围电子',
    cover: 'dawn',
    note: '早上开窗时喜欢听一点缓慢的合成器，和楼下第一班车的声音混在一起。',
  },
  {
    title: 'Rain on Glass',
    genre: '雨声白噪音',
    cover: 'glass',
    note: '读书时我偏爱落在玻璃上的细雨，翻过一页，才发现雨已经下了很久。',
  },
  {
    title: 'Blue Hour',
    genre: '城市爵士',
    cover: 'blue',
    note: '天刚变蓝，路灯一盏盏亮起来。这几分钟，最适合听低音提琴。',
  },
  {
    title: 'Afterglow',
    genre: '氛围电子',
    cover: 'glow',
    note: '整理散步拍的照片时，我会配上长长的尾音，让每一张都多停一会儿。',
  },
  {
    title: 'Drizzle',
    genre: '雨声白噪音',
    cover: 'rain',
    note: '雨点落在伞布上，比落在窗户上更闷一点。走快几步，它也跟着加速。',
  },
  { title: 'Night Walk', genre: '城市爵士', cover: 'night', note: '晚上绕远路回家，脚步会不知不觉跟上鼓刷的节奏。' },
  { title: 'Halation', genre: '氛围电子', cover: 'halo', note: '关掉屏幕后，喜欢让最后一个和弦自己散掉，再去关灯。' },
];
