// 小膳妈妈 · 网络采集菜谱（待审核数据）
// 说明：本文件是「数据采集阶段」产物，结构与 utils/recipes.js 完全一致。
// 每道菜带有 source 字段记录来源，建议人工核对后并入主库。
// 采集范围：适合宝妈的家庭快手菜、宝宝辅食/营养餐、汤羹；已避开主库现有 8 道菜。
// 采集日期：2026-11-22

const collectedRecipes = [
  // ============ 快手菜 ============
  {
    id: 'onion-mushroom-egg',
    name: '洋葱木耳炒鸡蛋',
    emoji: '🧅',
    image: '/image/dishes/onion-mushroom-egg.jpg',
    subtitle: '12 分钟下饭菜，新手零失败',
    desc: '洋葱甜辣、木耳脆嫩、鸡蛋香软，拌米饭能多吃半碗。泡木耳和切洋葱不辣眼的诀窍都写好了，厨房小白也能炒出蓬松金黄的鸡蛋。',
    duration: 12,
    difficulty: '简单',
    servings: '2 人份',
    category: '快手菜',
    tags: ['快手', '下饭', '新手零失败'],
    babyFriendly: false,
    color: '#FBEEDC',
    source: '下厨房 https://m.xiachufang.com/recipe/107685675',
    ingredients: {
      main: [
        { name: '洋葱', amount: '1 个（约 200g）' },
        { name: '干木耳', amount: '1 小把（约 10g）' },
        { name: '鸡蛋', amount: '3 个（约 150g）' },
      ],
      extra: [
        { name: '蒜', amount: '2 瓣（约 6g）' },
        { name: '生抽', amount: '1 瓷勺（约 15ml）' },
        { name: '盐', amount: '1/2 小勺（约 2g）' },
        { name: '食用油', amount: '3 瓷勺（约 45ml）' },
        { name: '葱花', amount: '少许（可选）' },
      ],
    },
    prep: {
      wash: [
        '木耳：30-40℃ 温水泡 10 分钟，加 1 小勺面粉搅匀吸附杂质，泡好后换清水冲洗 2 遍',
        '洋葱：剥去外皮、对半切后冲洗；想切时不辣眼，先放冰箱冷藏 15 分钟',
        '蒜剥皮洗净，小葱洗净沥干',
      ],
      cut: [
        '木耳掐掉根部硬蒂（硬且带泥沙），顺纹理撕成小朵，沥干水分',
        '洋葱切薄片，蒜切末，葱切葱花',
      ],
      ready: [
        '鸡蛋打入碗中加少许盐，筷子搅打 30 秒至起泡',
        '所有食材分盘摆在灶台旁，调料集中放好，开火后不用来回找',
      ],
    },
    steps: [
      {
        title: '炒鸡蛋',
        time: '1 分钟',
        desc: '热锅倒 2 瓷勺油，油热后倒入蛋液，中火快速翻炒至鸡蛋凝固蓬松，盛出备用。',
        tip: '炒鸡蛋用中火定型蓬松，别炒太久会老。',
      },
      {
        title: '炒配菜',
        time: '2 分钟',
        desc: '同一锅再加 1 瓷勺油，放蒜末爆香 10 秒，加洋葱片大火翻炒 1 分钟至半软，放入木耳再翻炒 1 分钟。',
        tip: '炒洋葱木耳转大火快炒，避免出水变软。',
      },
      {
        title: '调味混合',
        time: '1 分钟',
        desc: '加生抽和盐翻炒 30 秒，倒入炒好的鸡蛋，大火快速翻拌 1 分钟让食材入味，撒葱花出锅。',
        tip: '鸡蛋万一炒老了，混合时多翻拌几下让味道融合。',
      },
    ],
    reminder: '洋葱太辣可加少许糖中和；木耳泡发别超时，久泡的木耳不要吃。',
  },
  {
    id: 'green-pepper-pork',
    name: '青椒肉丝',
    emoji: '🌶️',
    image: '/image/dishes/green-pepper-pork.jpg',
    subtitle: '经典下饭快手菜，肉丝嫩滑',
    desc: '里脊肉切丝先腌后炒，肉丝滑嫩、青椒脆爽，从切配到出锅不复杂，是新手练手的第一道家常炒肉。',
    duration: 20,
    difficulty: '简单',
    servings: '2 人份',
    category: '快手菜',
    tags: ['快手', '下饭', '简单'],
    babyFriendly: false,
    color: '#EBF3E4',
    source: '下厨房 https://m.xiachufang.com/recipe/106483997',
    ingredients: {
      main: [
        { name: '里脊肉（或鸡胸肉）', amount: '200g' },
        { name: '青椒', amount: '2 根' },
      ],
      extra: [
        { name: '葱', amount: '1 根' },
        { name: '料酒', amount: '1 小勺' },
        { name: '生抽', amount: '1 汤匙' },
        { name: '盐', amount: '少许' },
        { name: '孜然粉', amount: '少许（可选）' },
        { name: '味极鲜', amount: '少许' },
      ],
    },
    prep: {
      wash: [
        '里脊肉用清水冲洗表面，沥干水分',
        '青椒洗净，去蒂去籽（怕辣可把里面白色筋膜去干净）',
        '葱洗净沥干',
      ],
      cut: [
        '里脊肉顺着纹理切成细丝',
        '青椒切丝，葱切花',
      ],
      ready: [
        '肉丝加料酒、生抽、少许盐和孜然粉抓匀，腌 20-30 分钟',
        '青椒丝、葱花装盘备用，调料摆在手边',
      ],
    },
    steps: [
      {
        title: '滑炒肉丝',
        time: '3 分钟',
        desc: '炒锅倒适量油，将腌好的里脊肉丝放入锅中炒至变色，盛出备用。',
        tip: '肉丝先炒后盛出，口感更嫩、不会炒老。',
      },
      {
        title: '爆香炒青椒',
        time: '2 分钟',
        desc: '锅中留少许油，爆香葱花，放入青椒丝翻炒至断生。',
        tip: '青椒断生即可，炒太久会发黄变软。',
      },
      {
        title: '回锅调味',
        time: '2 分钟',
        desc: '倒入炒好的肉丝，加少许味极鲜、盐、孜然粉，翻炒均匀即可出锅。',
        tip: '孜然粉按个人口味增减，不习惯可不放。',
      },
    ],
    reminder: '肉丝腌制 20 分钟以上更入味更嫩；用鸡胸肉记得别炒太久。',
  },
  {
    id: 'garlic-broccoli',
    image: '/image/dishes/garlic-broccoli.jpg',
    name: '蒜蓉西兰花',
    emoji: '🥦',
    subtitle: '清爽少油，10 分钟上桌',
    desc: '西兰花先盐水泡再焯水，蒜香浓郁又清爽。不放辣、做法简单，是餐桌上孩子也能吃的一道绿色菜。',
    duration: 10,
    difficulty: '简单',
    servings: '2 人份',
    category: '快手菜',
    tags: ['快手', '清淡', '简单'],
    babyFriendly: true,
    color: '#E9F4E6',
    source: '下厨房 https://m.xiachufang.com/recipe/106483997',
    ingredients: {
      main: [
        { name: '西兰花', amount: '1 颗（约 400g）' },
      ],
      extra: [
        { name: '蒜', amount: '3-4 瓣' },
        { name: '蚝油', amount: '1 汤匙' },
        { name: '盐', amount: '少许' },
      ],
    },
    prep: {
      wash: [
        '西兰花切成小块，加少许盐用清水浸泡 5 分钟，再冲洗干净',
        '蒜瓣剥皮洗净',
      ],
      cut: [
        '西兰花切成入口大小的小朵，梗部去皮切片',
        '蒜切末',
      ],
      ready: [
        '锅中烧适量水，西兰花焯水至煮沸后捞出备用',
        '蒜末装小碟，蚝油备好',
      ],
    },
    steps: [
      {
        title: '焯水',
        time: '3 分钟',
        desc: '锅加水烧开，放入西兰花焯水至再次煮沸即可捞出，保持翠绿。',
        tip: '焯水后颜色更漂亮，也能去掉生涩味。',
      },
      {
        title: '蒜末爆香',
        time: '1 分钟',
        desc: '炒锅倒油，放入蒜末炒出香味。',
        tip: '蒜末小火煸香，别炒焦。',
      },
      {
        title: '翻炒调味',
        time: '2 分钟',
        desc: '加入西兰花翻炒，放入蚝油翻炒均匀即可出锅。',
        tip: '这道偏清淡，觉得没盐味可出锅前加少许盐。',
      },
    ],
    reminder: '给宝宝吃可把西兰花焯得更软、切得更碎；对蚝油过敏可只用少许盐。',
  },
  {
    id: 'stir-fried-lotus',
    image: '/image/dishes/stir-fried-lotus.jpg',
    name: '素炒藕丁',
    emoji: '🪷',
    subtitle: '清脆爽口，不放肉也下饭',
    desc: '莲藕切丁清炒，中途少量加水防止干锅，炒出来脆嫩爽口，是不吃辣的大人和小朋友都合适的一道素菜。',
    duration: 10,
    difficulty: '简单',
    servings: '2 人份',
    category: '快手菜',
    tags: ['快手', '清淡', '素菜'],
    babyFriendly: true,
    color: '#F5EDDD',
    source: '下厨房 https://xiachufang.com/recipe/102872802',
    ingredients: {
      main: [
        { name: '莲藕', amount: '2 小段（约 300g）' },
      ],
      extra: [
        { name: '食用油', amount: '适量' },
        { name: '盐', amount: '1 小勺（宝宝版减半或不加）' },
      ],
    },
    prep: {
      wash: [
        '莲藕去皮，用清水冲洗干净表面的藕泥',
        '切面若有发黑，用流水多冲一下',
      ],
      cut: [
        '莲藕先切条再切成小丁，尽量大小一致',
      ],
      ready: [
        '切好的藕丁泡在清水里防氧化变黑，炒前捞出沥干',
      ],
    },
    steps: [
      {
        title: '翻炒藕丁',
        time: '3 分钟',
        desc: '热锅加油，油热后放入藕丁翻炒片刻，加入一小勺盐继续翻炒。',
        tip: '藕丁沥干再下锅，才不会溅油。',
      },
      {
        title: '少量加水',
        time: '4 分钟',
        desc: '翻炒过程中可分两次淋入少量清水，炒到水分收干、藕丁断生。',
        tip: '少量加水能防糊锅，还能让藕丁更脆嫩。',
      },
      {
        title: '出锅',
        time: '1 分钟',
        desc: '水分炒干、藕丁断生后即可盛出；起锅前可撒一点葱花增香。',
        tip: '利用藕本身的清甜就很好吃，不需要额外增味剂。',
      },
    ],
    reminder: '宝宝版：1 岁内不加盐，用藕的清甜提味即可。莲藕泡水防发黑；炒制时别一次加太多水，否则会变成煮藕。',
  },

  // ============ 营养菜 ============
  {
    id: 'braised-chicken-wings',
    image: '/image/dishes/braised-chicken-wings.jpg',
    name: '红烧鸡翅',
    emoji: '🍗',
    subtitle: '孩子最爱的下饭硬菜',
    desc: '鸡翅先焯水去腥、再煎到微黄，加料汁焖煮收汁，颜色红亮、肉质入味。做法固定，第一次做也不容易翻车。',
    duration: 35,
    difficulty: '中等',
    servings: '3 人份',
    category: '营养菜',
    tags: ['下饭', '孩子爱吃', '家常'],
    babyFriendly: false,
    color: '#F8E7DA',
    source: '下厨房 https://www.xiachufang.com/recipe/106515789/',
    ingredients: {
      main: [
        { name: '鸡翅', amount: '10 个（约 500g）' },
      ],
      extra: [
        { name: '红烧料包', amount: '1 包（或生抽+老抽+冰糖）' },
        { name: '姜', amount: '3 片' },
        { name: '葱', amount: '2 段' },
        { name: '蒜', amount: '3 瓣' },
      ],
    },
    prep: {
      wash: [
        '鸡翅用清水洗净，如有残毛可拔净',
        '姜、葱、蒜洗净',
      ],
      cut: [
        '鸡翅两面各划 1-2 刀，方便入味',
        '姜切片，葱切段，蒜切片',
      ],
      ready: [
        '鸡翅冷水入锅，加葱姜段和料酒焯水后捞出，用温水冲净浮沫',
        '红烧料汁提前备好，摆在灶台旁',
      ],
    },
    steps: [
      {
        title: '焯水去腥',
        time: '6 分钟',
        desc: '鸡翅冷水入锅，加葱姜和料酒，水开后煮出浮沫，捞出用温水冲净沥干。',
        tip: '冷水下锅才能逼出血水，用温水冲避免肉质变柴。',
      },
      {
        title: '煎至微黄',
        time: '5 分钟',
        desc: '锅里放少量油，放入鸡翅煎至表皮微黄，加入姜蒜片翻炒均匀。',
        tip: '煎到两面金黄，红烧后更香、不易散。',
      },
      {
        title: '焖煮入味',
        time: '20 分钟',
        desc: '倒入红烧料包和适量清水，大火煮开后转中火煮 20 分钟。',
        tip: '水量没过鸡翅即可，中途别频繁揭盖。',
      },
      {
        title: '大火收汁',
        time: '4 分钟',
        desc: '开大火收汁，汤汁浓稠裹住鸡翅即可出锅。',
        tip: '收汁时要看着锅，勤翻动防止粘锅糊底。',
      },
    ],
    reminder: '没有红烧料包可用 2 勺生抽 + 半勺老抽 + 少许冰糖代替；收汁别收太干，拌饭刚好。',
  },
  {
    id: 'garlic-fans-napa',
    image: '/image/dishes/garlic-fans-napa.jpg',
    name: '蒜蓉粉丝娃娃菜',
    emoji: '🥬',
    subtitle: '蒸一蒸就上桌，鲜甜软嫩',
    desc: '粉丝吸满酱汁、娃娃菜蒸得软甜，用蒸锅就能完成，少油少烟，是很适合全家的一道清爽菜。',
    duration: 25,
    difficulty: '简单',
    servings: '2 人份',
    category: '营养菜',
    tags: ['清淡', '蒸菜', '少油'],
    babyFriendly: true,
    color: '#EAF2E4',
    source: '下厨房 https://www.xiachufang.com/recipe/106515789/',
    ingredients: {
      main: [
        { name: '娃娃菜', amount: '1 颗' },
        { name: '粉丝', amount: '1 把' },
      ],
      extra: [
        { name: '蒜末', amount: '适量' },
        { name: '葱末', amount: '少许' },
        { name: '蒸鱼豉油（或煮汁料）', amount: '适量' },
      ],
    },
    prep: {
      wash: [
        '娃娃菜掰开叶片，逐片冲洗干净（根部易藏泥沙）',
        '小葱洗净',
      ],
      cut: [
        '娃娃菜对半切开或整片使用，蒜切末，葱切末',
      ],
      ready: [
        '粉丝用冷水提前泡软',
        '蒜末、葱末和调料备好',
      ],
    },
    steps: [
      {
        title: '泡软粉丝',
        time: '10 分钟',
        desc: '粉丝提前用冷水泡软，剪短一些方便摆盘。',
        tip: '冷水泡的粉丝更有韧性，蒸后不易烂。',
      },
      {
        title: '调蒜蓉汁',
        time: '3 分钟',
        desc: '热锅热油加蒜末炒香，倒入蒸鱼豉油和少许水煮沸后关火备用。',
        tip: '蒜末稍微炒一下更香，别炒焦。',
      },
      {
        title: '摆盘淋汁',
        time: '2 分钟',
        desc: '娃娃菜放入盘中，上面铺泡软的粉丝，把蒜蓉酱汁均匀淋上。',
        tip: '粉丝铺平，方便均匀吸汁。',
      },
      {
        title: '隔水蒸',
        time: '20 分钟',
        desc: '水开后上锅隔水蒸 20 分钟，出锅撒葱末即可。',
        tip: '蒸到娃娃菜透明软烂最入味。',
      },
    ],
    reminder: '蒸好后可再淋少许热油激香；给宝宝吃可少放豉油。',
  },
  {
    id: 'chicken-veggie-cubes',
    name: '鸡胸肉时蔬丁',
    emoji: '🍱',
    image: '/image/dishes/chicken-veggie-cubes.jpg',
    subtitle: '一锅搞定肉和菜，营养均衡',
    desc: '鸡胸肉丁先腌后炒，配上黄瓜、胡萝卜和玉米粒，颜色丰富、清爽不腻，一篇搞定主食之外的营养搭配。',
    duration: 25,
    difficulty: '简单',
    servings: '2 人份',
    category: '营养菜',
    tags: ['高蛋白', '均衡', '清淡'],
    babyFriendly: true,
    color: '#FDF0DC',
    source: '下厨房 https://m.xiachufang.com/recipe/106483997',
    ingredients: {
      main: [
        { name: '鸡胸肉', amount: '200g' },
        { name: '黄瓜', amount: '1 根' },
        { name: '胡萝卜', amount: '1 小根' },
        { name: '玉米粒', amount: '适量' },
      ],
      extra: [
        { name: '蒜', amount: '3 瓣' },
        { name: '葱姜水', amount: '2 汤匙（去腥用）' },
        { name: '生抽', amount: '少许（宝宝版可省）' },
        { name: '盐', amount: '少许（1 岁内不加）' },
        { name: '香油', amount: '几滴' },
        { name: '蚝油', amount: '1 汤匙（宝宝版可省）' },
      ],
    },
    prep: {
      wash: [
        '鸡胸肉冲洗沥干，黄瓜、胡萝卜洗净',
        '蒜剥皮洗净',
      ],
      cut: [
        '鸡胸肉切成小丁',
        '黄瓜、胡萝卜切丁，玉米粒备好，蒜切末',
      ],
      ready: [
        '鸡胸肉丁加葱姜水、生抽、香油抓匀去腥，腌 20-30 分钟（宝宝版不加盐）',
        '各色蔬菜丁分盘装好',
      ],
    },
    steps: [
      {
        title: '炒鸡丁',
        time: '4 分钟',
        desc: '锅中倒适量油，中小火将鸡胸肉丁炒至变色后盛出备用。',
        tip: '中小火滑炒，鸡丁更嫩不柴。',
      },
      {
        title: '炒时蔬',
        time: '3 分钟',
        desc: '锅中留少许油，蒜末炒香，倒入胡萝卜丁、黄瓜丁、玉米粒翻炒至断生。',
        tip: '胡萝卜比黄瓜难熟，可先下胡萝卜。',
      },
      {
        title: '合炒调味',
        time: '2 分钟',
        desc: '倒回鸡胸肉丁翻炒，加蚝油炒匀即可出锅。',
        tip: '不喜欢蚝油可换成少许盐调味；宝宝版两种都可省略，保持原味。',
      },
    ],
    reminder: '宝宝版：用葱姜水去腥、不含酒精，1 岁内不加盐、蚝油可省。鸡胸肉腌过更嫩；蔬菜断生即可，保持爽脆口感。',
  },

  // ============ 宝宝辅食 / 营养餐 ============
  {
    id: 'tomato-egg-noodles',
    name: '番茄鸡蛋面',
    emoji: '🍜',
    image: '/image/dishes/tomato-egg-noodles.jpg',
    subtitle: '有汤有面，宝宝一碗吃光',
    desc: '番茄去皮煮出沙甜的汁，面条煮软剪短，最后淋蛋花。有主食有菜有蛋白，是宝宝不爱吃饭时最稳妥的一碗。',
    duration: 15,
    difficulty: '简单',
    servings: '1 人份（宝宝）',
    category: '宝宝辅食',
    tags: ['辅食', '主食', '开胃'],
    babyFriendly: true,
    color: '#FCE9DC',
    source: '今日头条 https://m.toutiao.com/article/7645887168270828047',
    ingredients: {
      main: [
        { name: '番茄', amount: '1 个' },
        { name: '鸡蛋', amount: '1 个' },
        { name: '宝宝面', amount: '50g' },
      ],
      extra: [
        { name: '青菜末', amount: '少许（可选）' },
        { name: '盐', amount: '少许（1 岁内不加）' },
      ],
    },
    prep: {
      wash: [
        '番茄洗净，顶部划十字，用热水烫一下轻松去皮',
        '青菜洗净（如果要加）',
      ],
      cut: [
        '去皮番茄切碎',
        '青菜焯软后切碎末',
      ],
      ready: [
        '鸡蛋打散备用',
        '宝宝面备好，辅食剪放在手边',
      ],
    },
    steps: [
      {
        title: '煮番茄汁',
        time: '4 分钟',
        desc: '锅里加少量水，放入番茄碎，小火煮到出汁、番茄变软。',
        tip: '番茄去皮后更容易煮烂、宝宝也好消化。',
      },
      {
        title: '下面条',
        time: '5 分钟',
        desc: '番茄煮软后加入宝宝面，煮到面条变软，捞出用辅食剪剪短。',
        tip: '面条一定要煮软，月龄小的剪得碎一点。',
      },
      {
        title: '淋蛋花',
        time: '2 分钟',
        desc: '鸡蛋打散，等面条快熟时边倒边搅，搅成漂亮蛋花。',
        tip: '倒蛋液时别急着搅，静置几秒再轻推才成片。',
      },
      {
        title: '出锅',
        time: '1 分钟',
        desc: '加入青菜末再煮一小会儿，调味后即可盛碗。',
        tip: '1 岁内宝宝不加盐，保持原味。',
      },
    ],
    reminder: '面条煮软、剪短是宝宝吃面不呛到的关键；想更丰富可加焯软的青菜末。宝宝版 1 岁内不加盐；鸡蛋属高致敏食材，首次给宝宝吃请先少量试吃、白天在家观察 2-3 天，无过敏反应再正常食用。',
  },
  {
    id: 'minced-meat-tofu-pot',
    name: '肉末豆腐羹',
    emoji: '🍲',
    image: '/image/dishes/minced-meat-tofu-pot.jpg',
    subtitle: '嫩滑好吞，补蛋白',
    desc: '肉末剁细、豆腐压碎煮成羹，比干吃肉末更好入口，豆腐嫩、肉末不柴，配软米饭或单独吃都合适。',
    duration: 15,
    difficulty: '简单',
    servings: '1-2 人份（宝宝）',
    category: '宝宝辅食',
    tags: ['辅食', '补蛋白', '软烂'],
    babyFriendly: true,
    color: '#F7F0E2',
    source: '今日头条 https://m.toutiao.com/article/7645887168270828047',
    ingredients: {
      main: [
        { name: '嫩豆腐', amount: '1 块（约 150g）' },
        { name: '猪肉末（或牛肉末）', amount: '50g' },
        { name: '青菜', amount: '少许' },
      ],
      extra: [
        { name: '水淀粉', amount: '少许（可选）' },
        { name: '盐', amount: '少许（1 岁内不加）' },
      ],
    },
    prep: {
      wash: [
        '青菜洗净，焯软后捞出',
        '肉末如为整肉，先冲洗再剁细',
      ],
      cut: [
        '豆腐用勺子压碎备用',
        '青菜切细末',
      ],
      ready: [
        '肉末剁得越细越好入口',
        '水淀粉调好，调料备齐',
      ],
    },
    steps: [
      {
        title: '煮肉末',
        time: '5 分钟',
        desc: '锅中加水烧开，先放肉末，用筷子搅散，煮到完全熟透。',
        tip: '肉末要搅散，避免结块宝宝不好吞。',
      },
      {
        title: '加豆腐',
        time: '4 分钟',
        desc: '加入压碎的豆腐，继续煮一会儿。',
        tip: '豆腐煮热即可，不用久煮。',
      },
      {
        title: '加青菜',
        time: '2 分钟',
        desc: '最后放入青菜末，煮一小会儿。',
        tip: '青菜最后放，颜色更绿、营养流失少。',
      },
      {
        title: '勾芡出锅',
        time: '2 分钟',
        desc: '想口感更顺滑可加少许水淀粉勾成薄芡，调味后出锅。',
        tip: '勾薄芡更好吞咽，1 岁内宝宝不加盐。',
      },
    ],
    reminder: '肉末剁细、豆腐压碎，是这道羹好不好入口的关键；配软米饭或单独吃都可以。',
  },
  {
    id: 'potato-chicken-mash',
    name: '土豆鸡肉泥',
    emoji: '🥔',
    image: '/image/dishes/potato-chicken-mash.jpg',
    subtitle: '刚练习吃肉的宝宝首选',
    desc: '土豆软糯能降低鸡肉的干柴感，混合后泥状好入口。想加蔬菜也可以拌一点胡萝卜碎或西兰花末。',
    duration: 20,
    difficulty: '简单',
    servings: '1 人份（宝宝）',
    category: '宝宝辅食',
    tags: ['辅食', '补蛋白', '软糯'],
    babyFriendly: true,
    color: '#F7EEDB',
    source: '今日头条 https://m.toutiao.com/article/7645887168270828047',
    ingredients: {
      main: [
        { name: '土豆', amount: '1 个（约 150g）' },
        { name: '鸡腿肉（或鸡胸肉）', amount: '100g' },
      ],
      extra: [
        { name: '胡萝卜碎 / 西兰花末', amount: '少许（可选）' },
      ],
    },
    prep: {
      wash: [
        '土豆去皮后用清水冲洗',
        '鸡肉冲洗干净',
      ],
      cut: [
        '土豆去皮切小块',
        '鸡肉切碎，或提前剁成鸡肉泥',
      ],
      ready: [
        '蒸锅加水烧开，备好蒸碗',
        '要加蔬菜的话先把胡萝卜或西兰花焯软切碎',
      ],
    },
    steps: [
      {
        title: '蒸土豆',
        time: '12 分钟',
        desc: '土豆块上锅蒸熟，取出压成泥。',
        tip: '蒸比煮更少水，土豆更绵密。',
      },
      {
        title: '处理鸡肉',
        time: '6 分钟',
        desc: '鸡肉煮熟后切碎，或剁成泥再蒸熟。',
        tip: '鸡腿肉比鸡胸肉嫩，宝宝更容易接受。',
      },
      {
        title: '混合调软',
        time: '2 分钟',
        desc: '把土豆泥和鸡肉碎混合，太干就加一点温水或鸡肉汤调软。',
        tip: '调成湿润的泥状，宝宝更好吞咽。',
      },
    ],
    reminder: '鸡腿肉更嫩；土豆泥能中和鸡肉的柴感，适合刚开始练习吃肉的宝宝。',
  },
  {
    id: 'salmon-pumpkin-rice-balls',
    name: '三文鱼南瓜杂粮小饭团',
    emoji: '🍙',
    image: '/image/dishes/salmon-pumpkin-rice-balls.jpg',
    subtitle: '3 岁+ 一口一个的营养主食',
    desc: '杂粮饭拌进南瓜泥和三文鱼碎，捏成一口大小的小饭团，撒点海苔碎。主食、蛋白、蔬菜全都有，娃抓着啃特别有成就感。',
    duration: 25,
    difficulty: '简单',
    servings: '2 人份（3 岁+）',
    category: '宝宝辅食',
    tags: ['3岁+', '高蛋白', '手指食物'],
    babyFriendly: true,
    color: '#FBE9D9',
    source: '澎湃新闻 https://m.thepaper.cn/newsdetail_forward_33989486',
    ingredients: {
      main: [
        { name: '杂粮米（白米+糙米）', amount: '适量' },
        { name: '南瓜', amount: '一小块（约 150g）' },
        { name: '三文鱼', amount: '80g' },
      ],
      extra: [
        { name: '海苔碎', amount: '少许' },
      ],
    },
    prep: {
      wash: [
        '杂粮米淘洗干净',
        '南瓜外皮洗净，去籽去瓤',
        '三文鱼冲洗干净，用厨房纸吸干水分',
      ],
      cut: [
        '南瓜去皮切成小块',
        '三文鱼仔细去刺后切碎',
      ],
      ready: [
        '杂粮米加水煮软备用',
        '南瓜上锅蒸熟压成泥',
        '三文鱼碎、南瓜泥、海苔碎分别装好',
      ],
    },
    steps: [
      {
        title: '煮杂粮饭',
        time: '18 分钟',
        desc: '白米加糙米淘净后加水煮软，煮好后稍晾凉。',
        tip: '糙米比白米多膳食纤维，要煮得更软一点。',
      },
      {
        title: '拌馅料',
        time: '3 分钟',
        desc: '把蒸熟的南瓜泥和三文鱼碎拌进杂粮饭里，搅拌均匀。',
        tip: '三文鱼一定要把刺去干净。',
      },
      {
        title: '捏饭团',
        time: '3 分钟',
        desc: '手上沾点水，把拌好的饭捏成一口大小的小饭团。',
        tip: '手上沾水不粘米，饭团更好捏。',
      },
      {
        title: '撒海苔碎',
        time: '1 分钟',
        desc: '饭团表面撒点海苔碎即可。',
        tip: '一口一个，娃自己抓着吃更有兴趣。',
      },
    ],
    reminder: '三文鱼的 ω-3 和优质蛋白对大脑眼睛好，挑食期做成小饭团能多塞两口。鱼属高致敏食材，首次给宝宝吃请先少量试吃、白天在家观察 2-3 天；对鱼虾蟹贝过敏的宝宝需回避。',
  },
  {
    id: 'spinach-cheese-pancake',
    name: '菠菜鸡蛋奶酪小软饼',
    emoji: '🥞',
    image: '/image/dishes/spinach-cheese-pancake.jpg',
    subtitle: '3 岁+ 把蔬菜藏进饼里',
    desc: '菠菜焯碎拌进蛋糊摊成小饼，半凝固时撒奶酪，煎到融化微焦。不爱吃菜的娃也能一口蔬菜一口蛋白吃下去。',
    duration: 15,
    difficulty: '简单',
    servings: '2 人份（3 岁+）',
    category: '宝宝辅食',
    tags: ['3岁+', '补钙', '藏蔬菜'],
    babyFriendly: true,
    color: '#E9F1DC',
    source: '澎湃新闻 https://m.thepaper.cn/newsdetail_forward_33989486',
    ingredients: {
      main: [
        { name: '菠菜', amount: '一小把（约 100g）' },
        { name: '鸡蛋', amount: '2 个' },
        { name: '面粉', amount: '2 汤匙' },
      ],
      extra: [
        { name: '马苏里拉奶酪', amount: '少许' },
        { name: '食用油', amount: '少许' },
      ],
    },
    prep: {
      wash: [
        '菠菜洗净，根部重点冲洗泥沙',
      ],
      cut: [
        '菠菜焯水后挤干，切成碎末',
      ],
      ready: [
        '鸡蛋打散，加入菠菜碎和面粉拌成糊',
        '奶酪备好，平底锅预热',
      ],
    },
    steps: [
      {
        title: '焯菠菜',
        time: '3 分钟',
        desc: '菠菜入沸水焯软，捞出挤干水分后切碎。',
        tip: '焯水能去掉大部分草酸，更利于钙吸收。',
      },
      {
        title: '拌蛋糊',
        time: '2 分钟',
        desc: '菠菜碎拌进蛋液，加面粉搅匀成糊。',
        tip: '面糊别太稀，摊饼更好成形。',
      },
      {
        title: '摊饼撒奶酪',
        time: '6 分钟',
        desc: '平底锅少油，倒入蛋糊摊成小圆饼，半凝固时撒一层奶酪，翻面煎到奶酪融化微焦。',
        tip: '小火慢煎，两面金黄、奶酪融化即可。',
      },
    ],
    reminder: '菠菜的叶酸维C、鸡蛋的优质蛋白、奶酪的钙全都有，切成小块方便抓着吃。鸡蛋和奶酪（牛奶）属高致敏食材，首次给宝宝吃请先少量试吃、白天在家观察 2-3 天，无过敏反应再正常食用。',
  },
  {
    id: 'yam-pork-dumplings',
    name: '山药香菇猪肉小煎饺',
    emoji: '🥟',
    image: '/image/dishes/yam-pork-dumplings.jpg',
    subtitle: '3 岁+ 练习用勺叉的小饺子',
    desc: '山药蒸熟压泥拌猪肉末和香菇碎包成小饺子，先煎后焖，底面金黄、内馅软糯。少油少盐，比外面买的放心。',
    duration: 30,
    difficulty: '中等',
    servings: '2 人份（3 岁+）',
    category: '宝宝辅食',
    tags: ['3岁+', '补铁', '手指食物'],
    babyFriendly: true,
    color: '#F4ECDF',
    source: '澎湃新闻 https://m.thepaper.cn/newsdetail_forward_33989486',
    ingredients: {
      main: [
        { name: '山药', amount: '一小段（约 150g）' },
        { name: '猪肉末', amount: '100g' },
        { name: '香菇', amount: '3-4 朵' },
        { name: '饺子皮', amount: '适量' },
      ],
      extra: [
        { name: '食用油', amount: '少许' },
        { name: '盐', amount: '少许（1 岁内不加）' },
      ],
    },
    prep: {
      wash: [
        '山药外皮洗净（处理时建议戴手套防手痒）',
        '香菇伞盖和褶皱处冲洗干净，去根部硬蒂',
      ],
      cut: [
        '山药蒸熟后压成泥',
        '香菇切碎，和猪肉末、山药泥拌成馅',
      ],
      ready: [
        '饺子皮备好，馅料加少许盐拌匀调味（1 岁内不加盐）',
        '平底锅预热',
      ],
    },
    steps: [
      {
        title: '蒸山药',
        time: '12 分钟',
        desc: '山药去皮切段上锅蒸熟，压成泥。',
        tip: '去皮时戴手套，避免山药黏液让手发痒。',
      },
      {
        title: '拌馅包饺',
        time: '8 分钟',
        desc: '山药泥、猪肉末和香菇碎拌匀，包进饺子皮里捏紧。',
        tip: '包小一点，方便宝宝抓握和一口吃下。',
      },
      {
        title: '煎焖成熟',
        time: '8 分钟',
        desc: '平底锅少油，放入小煎饺煎到底面金黄，加少量水盖盖焖熟，出锅切半。',
        tip: '加水焖一下保证内馅熟透，皮也不会太硬。',
      },
    ],
    reminder: '猪肉补铁补蛋白、山药软糯补钾、香菇带菌菇多糖，3 岁+ 自己夹着吃特别有成就感。宝宝版 1 岁内不加盐，少油煎制即可。',
  },

  // ============ 汤羹 ============
  {
    id: 'winter-melon-shrimp-soup',
    name: '冬瓜虾皮汤',
    emoji: '🥣',
    image: '/image/dishes/winter-melon-shrimp-soup.jpg',
    subtitle: '清清爽爽，10 分钟一锅汤',
    desc: '虾皮先炒香，加水和冬瓜煮到透明，汤清味鲜。想喝汤多加点水就是一锅清爽的冬瓜汤。',
    duration: 10,
    difficulty: '简单',
    servings: '2 人份',
    category: '汤羹',
    tags: ['快手', '清淡', '汤羹'],
    babyFriendly: true,
    color: '#E9F1F0',
    source: '下厨房 https://m.xiachufang.com/recipe/106483997',
    ingredients: {
      main: [
        { name: '冬瓜', amount: '一块（约 300g）' },
        { name: '虾皮（海米）', amount: '1 小把' },
      ],
      extra: [
        { name: '食用油', amount: '少许' },
        { name: '盐', amount: '少许（宝宝版 1 岁内不加）' },
      ],
    },
    prep: {
      wash: [
        '冬瓜外皮洗净，去瓤去籽',
        '虾皮用清水快速冲洗一下（怕咸可多泡一会）',
      ],
      cut: [
        '冬瓜切成薄片，越薄越容易煮透',
      ],
      ready: [
        '冬瓜片、虾皮分别装盘，调料备好',
      ],
    },
    steps: [
      {
        title: '煸香虾皮',
        time: '2 分钟',
        desc: '锅中倒少许油，中小火把虾皮炒出香味。',
        tip: '中小火慢煸，虾皮焦香汤更鲜。',
      },
      {
        title: '下冬瓜煮',
        time: '6 分钟',
        desc: '加入能没过冬瓜的清水，放入冬瓜片，加少许盐，煮开后转小火煮 5 分钟。',
        tip: '冬瓜煮到透明就熟了；靠虾皮提鲜，不需要额外增味剂。',
      },
      {
        title: '出锅',
        time: '1 分钟',
        desc: '尝味调整咸淡后即可盛碗。',
        tip: '想喝汤可多加点水，就是清爽冬瓜汤。',
      },
    ],
    reminder: '宝宝版：1 岁内不加盐、不放增味剂，虾皮减量或省略。虾皮属高致敏食材（虾蟹贝交叉过敏需整体回避），首次给宝宝喝请先少量试吃、白天在家观察 2-3 天。',
  },
  {
    id: 'winter-melon-shrimp-tofu-soup',
    name: '冬瓜鲜虾豆腐羹',
    emoji: '🦐',
    image: '/image/dishes/winter-melon-shrimp-tofu-soup.jpg',
    subtitle: '18 月龄+ 温润好吞咽',
    desc: '冬瓜、鲜虾、豆腐一锅煮，最后勾个薄芡，汤汤水水好吞咽。换季想给娃来点温润的，这碗正合适。',
    duration: 20,
    difficulty: '简单',
    servings: '1-2 人份（18 月龄+）',
    category: '汤羹',
    tags: ['18月龄+', '补钙', '软烂'],
    babyFriendly: true,
    color: '#E6F0EC',
    source: '澎湃新闻 https://m.thepaper.cn/newsdetail_forward_33989486',
    ingredients: {
      main: [
        { name: '冬瓜', amount: '一小块（约 150g）' },
        { name: '鲜虾', amount: '3-4 只' },
        { name: '嫩豆腐', amount: '半块（约 100g）' },
      ],
      extra: [
        { name: '淀粉', amount: '少许' },
      ],
    },
    prep: {
      wash: [
        '冬瓜洗净，去瓤去籽',
        '鲜虾去头去壳，挑去虾线后冲洗干净',
      ],
      cut: [
        '冬瓜切成小丁',
        '鲜虾剁成虾茸，豆腐切成小块',
      ],
      ready: [
        '淀粉加水调成水淀粉',
        '三种食材分别装盘备用',
      ],
    },
    steps: [
      {
        title: '煮冬瓜',
        time: '8 分钟',
        desc: '锅中加水烧开，放入冬瓜丁煮至变软透明。',
        tip: '冬瓜切小丁更容易煮软、好入口。',
      },
      {
        title: '下虾茸豆腐',
        time: '6 分钟',
        desc: '加入虾茸和豆腐块，煮到虾茸完全变色熟透。',
        tip: '虾茸用筷子搅散，避免结块。',
      },
      {
        title: '勾薄芡',
        time: '3 分钟',
        desc: '淋入水淀粉勾成薄芡，汤变得微微浓稠即可；1 岁内不加盐，18 月龄+也只需极少量。',
        tip: '薄芡让汤更顺滑，宝宝更好吞咽；靠虾和冬瓜的鲜味就足够。',
      },
    ],
    reminder: '冬瓜补维C和钾、鲜虾和豆腐都补钙，帮宝宝补充水分。宝宝版不加盐；鲜虾属高致敏食材（虾蟹贝交叉过敏需整体回避），首次给宝宝吃请先少量试吃、白天在家观察 2-3 天。',
  },
];

module.exports = {
  collectedRecipes,
  // 采集批次统计
  summary: {
    total: collectedRecipes.length,
    byCategory: collectedRecipes.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {}),
  },
};
