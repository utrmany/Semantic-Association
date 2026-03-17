import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type Category = 'animal' | 'color' | 'trait' | 'plant' | 'food' | 'transport' | 'element';
type NodeData = { id: string; label: string; category: Category; x: number; y: number };
type Connection = { id: string; source: string; target: string; isError: boolean; optimalDistance?: number };

type LevelData = {
  id: number;
  nodes: NodeData[];
  validPairs: { node1: string; node2: string; distance: number; message: string }[];
  invalidMessages: Record<string, string>;
};

const LEVEL_1: LevelData = {
  id: 1,
  nodes: [
    { id: 'dog', label: '🐶 小狗', category: 'animal', x: 500, y: 150 },
    { id: 'cat', label: '🐱 小猫', category: 'animal', x: 500, y: 300 },
    { id: 'frog', label: '🐸 青蛙', category: 'animal', x: 500, y: 450 },
    { id: 'tree', label: '🌳 树木', category: 'plant', x: 800, y: 150 },
    { id: 'lotus', label: '🌿 荷叶', category: 'plant', x: 800, y: 300 },
    { id: 'water', label: '💧 水', category: 'element', x: 800, y: 450 },
    { id: 'brown', label: '🟤 棕色', category: 'color', x: 800, y: 600 },
    { id: 'green', label: '🟢 绿色', category: 'color', x: 800, y: 750 },
    { id: 'bone', label: '🦴 骨头', category: 'trait', x: 1100, y: 150 },
    { id: 'meow', label: '🎵 喵喵叫', category: 'trait', x: 1100, y: 250 },
    { id: 'bark', label: '🔊 汪汪叫', category: 'trait', x: 1100, y: 350 },
    { id: 'fluffy', label: '☁️ 毛茸茸', category: 'trait', x: 1100, y: 450 },
  ],
  validPairs: [
    { node1: 'dog', node2: 'bark', distance: 150, message: '小狗的叫声是汪汪叫' },
    { node1: 'dog', node2: 'bone', distance: 150, message: '小狗最喜欢吃骨头' },
    { node1: 'dog', node2: 'fluffy', distance: 200, message: '小狗摸起来毛茸茸的' },
    { node1: 'dog', node2: 'brown', distance: 250, message: '有些小狗是棕色的' },
    { node1: 'cat', node2: 'meow', distance: 150, message: '小猫的叫声是喵喵叫' },
    { node1: 'cat', node2: 'fluffy', distance: 200, message: '小猫摸起来毛茸茸的' },
    { node1: 'frog', node2: 'lotus', distance: 150, message: '青蛙喜欢坐在荷叶上' },
    { node1: 'frog', node2: 'green', distance: 150, message: '青蛙是绿色的' },
    { node1: 'frog', node2: 'water', distance: 150, message: '青蛙生活在水边' },
    { node1: 'tree', node2: 'green', distance: 150, message: '树叶是绿色的' },
    { node1: 'tree', node2: 'brown', distance: 200, message: '树干是棕色的' },
    { node1: 'tree', node2: 'water', distance: 200, message: '树木需要水才能生长' },
    { node1: 'lotus', node2: 'green', distance: 150, message: '荷叶是绿色的' },
    { node1: 'lotus', node2: 'water', distance: 150, message: '荷叶生长在水里' },
    { node1: 'tree', node2: 'lotus', distance: 200, message: '都是绿色植物' },
  ],
  invalidMessages: {
    'dog-cat': '小狗汪汪叫，小猫亮爪子，一场“猫狗大战”即将上演！快把它们拉开！',
    'dog-frog': '小狗看着青蛙一蹦一跳，心想：这绿色的骨头怎么会自己动？',
    'cat-frog': '小猫盯着青蛙：这只绿色的老鼠长得真奇怪...',
    'dog-tree': '小狗在树下抬起了后腿... 咳咳，这个画面不宜展示！',
    'dog-lotus': '小狗想去踩荷叶，结果“扑通”一声掉进了水里！',
    'cat-tree': '小猫“嗖”地一下爬上了树，然后... 下不来了！',
    'cat-lotus': '小猫怕水，看到荷叶躲得远远的！',
    'frog-tree': '青蛙想爬树？它那滑溜溜的脚丫可抓不住树干！',
    'tree-bark': '树干要是会汪汪叫，那肯定是树精显灵了！',
    'lotus-bark': '荷叶汪汪叫？水里的鱼都要被吓跑啦！',
    'bone-bark': '骨头汪汪叫？这肯定是魔法世界才有的事！',
    'green-bark': '绿色的汪汪叫？声音还能有颜色吗？',
    'brown-bark': '棕色的汪汪叫？你是在通感吗？',
    'fluffy-bark': '毛茸茸的汪汪叫？虽然小狗毛茸茸，但叫声可摸不着哦！',
    'tree-meow': '树干喵喵叫？难道树洞里藏着一只小猫？',
    'lotus-meow': '荷叶喵喵叫？青蛙听了连夜搬家！',
    'cat-water': '大多数小猫可是非常讨厌水的哦！',
    'bone-water': '骨头掉进水里，小狗可要伤心了！',
    'bone-meow': '骨头喵喵叫？小狗听了都得愣住！',
    'green-meow': '绿色的喵喵叫？这猫叫声听起来很环保呀！',
    'brown-meow': '棕色的喵喵叫？听起来像巧克力味的！',
    'fluffy-meow': '毛茸茸的喵喵叫？这叫声一定很吸猫！',
    'frog-brown': '棕色的青蛙？难道它刚在泥坑里打过滚？',
    'tree-bone': '树上长骨头？那小狗天天都要去浇水了！',
    'lotus-bone': '荷叶上放骨头？青蛙表示：这玩意儿塞牙！',
    'green-bone': '绿色的骨头？这骨头是不是发霉了，千万别给小狗吃！',
    'brown-bone': '棕色的骨头？可能是烤焦了吧！',
    'tree-fluffy': '毛茸茸的树？你确定那不是一只巨大的毛毛虫？',
    'lotus-fluffy': '毛茸茸的荷叶？那水珠可就滚不起来啦！',
    'green-fluffy': '绿色的毛茸茸？听起来像个长满青苔的网球！',
    'brown-fluffy': '棕色的毛茸茸？这难道是一只隐藏的泰迪熊？',
    'bark-meow': '汪汪叫和喵喵叫混在一起？这是在开动物演唱会吗！',
    'green-brown': '绿配棕... 像棵树？但它们不能直接连哦！',
    'bone-fluffy': '毛茸茸的骨头？这绝对是放太久长绿毛了！',
    'lotus-brown': '枯萎的荷叶才是棕色的，现在的荷叶正绿着呢！',
    'cat-brown': '虽然有棕色的猫，但这里的小猫想保持它的神秘色！',
    'frog-bone': '青蛙：这骨头比我还大，你想让我怎么下口？',
    'cat-bone': '小猫：快拿走快拿走，本喵只对小鱼干感兴趣！',
    'cat-green': '绿色的猫咪？这是从哪个外星来的喵星人呀？',
    'dog-green': '绿色的狗？它是掉进绿油漆桶里了吗？',
    'frog-fluffy': '青蛙：我可是滑溜溜的，才不要长一身毛！',
    'frog-meow': '青蛙喵喵叫？难道它想假装自己是猫咪去吃鱼？',
    'frog-bark': '青蛙汪汪叫？这池塘也太吵了吧！',
    'cat-bark': '小猫汪汪叫？难道是打入汪星人内部的卧底？',
    'dog-meow': '小狗要是喵喵叫，那肯定是去学外语了！',
    'cat-water': '大多数小猫可是非常讨厌水的哦！',
    'bone-water': '骨头掉进水里，小狗可要伤心了！',
    'water-bark': '水里汪汪叫？那是小狗在洗澡吧！',
    'water-fluffy': '毛茸茸的水？这水怕是结冰长毛了！',
    'water-green': '绿色的水？那可能是长满了水藻，青蛙看了直呼内行！',
    'brown-green': '棕色配绿色？像是一棵树的颜色，但颜色之间不能连哦！',
    'tree-bone': '树上长骨头？那小狗天天都要去浇水了！'
  }
};

const LEVEL_2: LevelData = {
  id: 2,
  nodes: [
    { id: 'apple', label: '🍎 苹果', category: 'food', x: 500, y: 150 },
    { id: 'banana', label: '🍌 香蕉', category: 'food', x: 500, y: 300 },
    { id: 'lemon', label: '🍋 柠檬', category: 'food', x: 500, y: 450 },
    { id: 'broccoli', label: '🥦 西兰花', category: 'food', x: 500, y: 600 },
    { id: 'grape', label: '🍇 葡萄', category: 'food', x: 500, y: 750 },
    { id: 'chili', label: '🌶️ 辣椒', category: 'food', x: 700, y: 450 },
    { id: 'computer', label: '💻 电脑', category: 'food', x: 700, y: 150 },
    { id: 'red', label: '🔴 红色', category: 'color', x: 850, y: 150 },
    { id: 'yellow', label: '🟡 黄色', category: 'color', x: 850, y: 350 },
    { id: 'green2', label: '🟢 绿色', category: 'color', x: 850, y: 550 },
    { id: 'purple', label: '🟣 紫色', category: 'color', x: 850, y: 750 },
    { id: 'sweet', label: '🍬 甜甜的', category: 'trait', x: 1200, y: 150 },
    { id: 'sour', label: '😖 酸酸的', category: 'trait', x: 1200, y: 300 },
    { id: 'crunchy', label: '💥 脆脆的', category: 'trait', x: 1200, y: 450 },
    { id: 'spicy', label: '🔥 辣辣的', category: 'trait', x: 1200, y: 600 },
    { id: 'juicy', label: '🧃 多汁的', category: 'trait', x: 1200, y: 750 },
  ],
  validPairs: [
    { node1: 'apple', node2: 'red', distance: 150, message: '苹果是红色的' },
    { node1: 'apple', node2: 'sweet', distance: 250, message: '苹果吃起来甜甜的' },
    { node1: 'apple', node2: 'crunchy', distance: 350, message: '苹果咬下去脆脆的' },
    { node1: 'apple', node2: 'juicy', distance: 200, message: '苹果咬一口很多汁' },
    { node1: 'banana', node2: 'yellow', distance: 150, message: '香蕉是黄色的' },
    { node1: 'banana', node2: 'sweet', distance: 250, message: '香蕉吃起来甜甜的' },
    { node1: 'lemon', node2: 'yellow', distance: 150, message: '柠檬是黄色的' },
    { node1: 'lemon', node2: 'sour', distance: 150, message: '柠檬非常酸' },
    { node1: 'lemon', node2: 'juicy', distance: 250, message: '柠檬可以榨出很多汁' },
    { node1: 'broccoli', node2: 'green2', distance: 150, message: '西兰花是绿色的' },
    { node1: 'broccoli', node2: 'crunchy', distance: 150, message: '西兰花吃起来脆脆的' },
    { node1: 'grape', node2: 'purple', distance: 150, message: '葡萄是紫色的' },
    { node1: 'grape', node2: 'sweet', distance: 250, message: '葡萄吃起来甜甜的' },
    { node1: 'grape', node2: 'juicy', distance: 200, message: '葡萄非常多汁' },
    { node1: 'chili', node2: 'red', distance: 150, message: '红辣椒是红色的' },
    { node1: 'chili', node2: 'spicy', distance: 150, message: '辣椒吃起来非常辣' },
    { node1: 'grape', node2: 'sour', distance: 250, message: '吃不到葡萄说葡萄酸' },
  ],
  invalidMessages: {
    'apple-yellow': '黄色的苹果？虽然有，但这里的苹果是红彤彤的哦！',
    'apple-sour': '这个苹果很甜，一点都不酸！',
    'banana-red': '红色的香蕉？那可能是没熟或者坏掉啦！',
    'banana-sour': '酸酸的香蕉？听起来有点可怕！',
    'lemon-red': '红色的柠檬？那可能是个伪装的西红柿！',
    'lemon-sweet': '甜甜的柠檬？你是不是加了太多糖？',
    'broccoli-red': '红色的西兰花？那可能是放太久变质了！',
    'broccoli-yellow': '黄色的西兰花？这西兰花开花了吧！',
    'broccoli-sweet': '甜甜的西兰花？除非你蘸了糖浆吃！',
    'broccoli-sour': '酸酸的西兰花？这道菜肯定做失败了！',
    'apple-banana': '苹果和香蕉？你想做水果沙拉吗，但它们不能连线哦！',
    'apple-lemon': '苹果配柠檬？这果汁喝下去五官都要挤在一起了！',
    'apple-broccoli': '苹果炒西兰花？这道黑暗料理我可不敢吃！',
    'banana-lemon': '香蕉和柠檬？一个软糯一个酸爽，口感太冲突啦！',
    'banana-broccoli': '香蕉拌西兰花？猴子看了都要连夜逃跑！',
    'lemon-broccoli': '柠檬汁挤在西兰花上？听起来像是一道减肥轻食！',
    'apple-green2': '绿色的苹果？那是青苹果，但这里画的是红富士！',
    'banana-green2': '绿色的香蕉？还没熟呢，吃了会涩嘴的！',
    'lemon-green2': '绿色的柠檬？那是青柠，但这里画的是黄柠檬哦！',
    'lemon-crunchy': '柠檬脆脆的？你是在吃冰冻柠檬吗！',
    'banana-crunchy': '香蕉脆脆的？那肯定是没熟的生香蕉！',
    'grape-crunchy': '葡萄脆脆的？虽然有脆提，但这里的葡萄是软软多汁的哦！',
    'red-yellow': '红色加黄色会变成橙色，但这里不是调色板哦！',
    'red-green2': '红配绿... 咳咳，对比太强烈啦，不能连！',
    'yellow-green2': '黄色加绿色？你想调出青草色吗？',
    'sweet-sour': '又甜又酸？你是在做糖醋排骨吗？',
    'sweet-healthy': '甜甜的通常糖分高，吃多了可就不健康啦！',
    'sour-healthy': '酸酸的健康？可能是在说苹果醋？',
    'red-sweet': '红色的甜？听起来像草莓糖，但颜色和味道不能直接连！',
    'red-sour': '红色的酸？难道是山楂？属性之间不能连哦！',
    'red-healthy': '红色的健康？红苹果确实健康，但属性不能互连！',
    'yellow-sweet': '黄色的甜？是蜂蜜吗？属性之间不能连哦！',
    'yellow-sour': '黄色的酸？一看就想流口水！属性之间不能连哦！',
    'yellow-healthy': '黄色的健康？多吃香蕉确实好！属性之间不能连哦！',
    'green2-sweet': '绿色的甜？难道是绿豆沙？属性之间不能连哦！',
    'green2-sour': '绿色的酸？青苹果申请出战！属性之间不能连哦！',
    'green2-healthy': '绿色的健康？绿色蔬菜确实是最棒的！属性之间不能连哦！',
    'grape-spicy': '辣葡萄？这口味太重了！',
    'chili-sweet': '甜辣椒？那还能叫辣椒吗！',
    'chili-juicy': '多汁的辣椒？一咬一口辣汁，太可怕了！',
    'purple-apple': '紫色的苹果？那是中了毒的苹果吧！',
    'broccoli-juicy': '多汁的西兰花？你是不是把它煮成汤了！',
    'banana-juicy': '多汁的香蕉？香蕉可是软糯的，哪来的汁！',
    'chili-healthy': '辣椒健康？吃多了可是会上火的哦！',
    'grape-yellow': '黄色的葡萄？那是提子吧，但这里画的是紫葡萄！',
    'chili-green2': '绿色的辣椒？那是青椒，但这里画的是红辣椒！',
    'purple-yellow': '紫色配黄色？对比色太刺眼啦！',
    'spicy-sweet': '又辣又甜？甜辣酱申请出战！',
    'spicy-sour': '又辣又酸？酸辣粉听了直呼内行！',
    'juicy-healthy': '多汁又健康？鲜榨果汁确实不错，但属性不能互连！',
    'grape-apple': '葡萄和苹果？水果大乱炖！',
    'chili-banana': '辣椒配香蕉？这绝对是黑暗料理界的王者！',
    'purple-red': '紫色和红色？颜色之间不能连线哦！',
    'spicy-healthy': '辣辣的健康？四川人表示赞同，但这里不能连！',
    'chili-sour': '酸辣椒？泡椒凤爪了解一下，但这里不能连！',
    'grape-red': '红色的葡萄？那是红提，这里是紫葡萄哦！',
    'grape-green2': '绿色的葡萄？那是青提，这里是紫葡萄哦！',
    'chili-purple': '紫色的辣椒？那是外星品种吧！',
    'apple-spicy': '辣苹果？你是不是撒了辣椒粉！',
    'banana-spicy': '辣香蕉？这味道简直不敢想象！',
    'lemon-spicy': '辣柠檬？酸辣汤的底料吗！',
    'broccoli-spicy': '辣西兰花？麻辣香锅里确实有，但这里不能连！',
    'red-juicy': '红色的多汁？听起来像西瓜，但属性不能连！',
    'yellow-juicy': '黄色的多汁？听起来像橙子，但属性不能连！',
    'green2-juicy': '绿色的多汁？听起来像青瓜，但属性不能连！',
    'purple-juicy': '紫色的多汁？听起来像葡萄，但属性不能连！',
    'purple-sweet': '紫色的甜？听起来像紫薯，但属性不能连！',
    'purple-sour': '紫色的酸？听起来像桑葚，但属性不能连！',
    'purple-healthy': '紫色的健康？紫甘蓝确实健康，但属性不能连！',
    'purple-spicy': '紫色的辣？这颜色看着就不好惹！',
    'computer-apple': '电脑和苹果？你是指那个被咬了一口的苹果公司吗！',
    'computer-banana': '电脑和香蕉？一边打游戏一边吃香蕉确实不错！',
    'computer-lemon': '电脑和柠檬？小心柠檬汁滴到键盘上！',
    'computer-broccoli': '电脑和西兰花？这是程序员的养生套餐吗！',
    'computer-grape': '电脑和葡萄？吃葡萄不吐葡萄皮，打字不看键盘！',
    'computer-chili': '电脑和辣椒？玩游戏太菜被辣眼睛了吗！',
    'computer-red': '红色的电脑？这可是限量版电竞主机！',
    'computer-yellow': '黄色的电脑？看起来像个大香蕉！',
    'computer-green2': '绿色的电脑？这是环保型电脑吗！',
    'computer-purple': '紫色的电脑？这颜色也太赛博朋克了吧！',
    'computer-sweet': '甜甜的电脑？你是不是把奶茶洒在上面了！',
    'computer-sour': '酸酸的电脑？这电脑是不是中病毒发酸了！',
    'computer-healthy': '健康的电脑？多杀毒确实能让电脑健康！',
    'computer-spicy': '辣辣的电脑？CPU温度过高，快要烧起来啦！',
    'computer-juicy': '多汁的电脑？进水了！快拔电源！',
    'apple-chili': '苹果和辣椒？这难道是传说中的辣味苹果派？',
    'green2-spicy': '绿色的辣辣的？你是在说青椒吗，但这里没有青椒哦！',
    'juicy-spicy': '多汁的辣辣的？这听起来像是一碗红油火锅汤！'
  }
};

const LEVEL_3: LevelData = {
  id: 3,
  nodes: [
    { id: 'car', label: '🚗 汽车', category: 'transport', x: 500, y: 150 },
    { id: 'plane', label: '✈️ 飞机', category: 'transport', x: 500, y: 350 },
    { id: 'ship', label: '🚢 轮船', category: 'transport', x: 500, y: 550 },
    { id: 'train', label: '🚄 高铁', category: 'transport', x: 500, y: 750 },
    { id: 'bicycle', label: '🚲 自行车', category: 'transport', x: 700, y: 450 },
    { id: 'poop', label: '💩 粪便', category: 'transport', x: 700, y: 150 },
    { id: 'glue', label: '🧴 胶水', category: 'element', x: 700, y: 750 },
    { id: 'road', label: '🛣️ 公路', category: 'element', x: 850, y: 150 },
    { id: 'sky', label: '☁️ 天空', category: 'element', x: 850, y: 350 },
    { id: 'sea', label: '🌊 海洋', category: 'element', x: 850, y: 550 },
    { id: 'track', label: '🛤️ 铁轨', category: 'element', x: 850, y: 750 },
    { id: 'fast', label: '⚡ 飞快', category: 'trait', x: 1200, y: 150 },
    { id: 'slow', label: '🐢 缓慢', category: 'trait', x: 1200, y: 350 },
    { id: 'eco', label: '🌱 环保', category: 'trait', x: 1200, y: 550 },
    { id: 'loud', label: '🔊 吵闹', category: 'trait', x: 1200, y: 750 },
  ],
  validPairs: [
    { node1: 'car', node2: 'road', distance: 150, message: '汽车在公路上行驶' },
    { node1: 'car', node2: 'fast', distance: 250, message: '汽车开得很快' },
    { node1: 'plane', node2: 'sky', distance: 150, message: '飞机在天空中飞行' },
    { node1: 'plane', node2: 'fast', distance: 150, message: '飞机是飞得最快的' },
    { node1: 'plane', node2: 'loud', distance: 200, message: '飞机起飞时非常吵闹' },
    { node1: 'ship', node2: 'sea', distance: 150, message: '轮船在海洋中航行' },
    { node1: 'ship', node2: 'slow', distance: 250, message: '轮船航行得比较缓慢' },
    { node1: 'train', node2: 'track', distance: 150, message: '高铁在铁轨上行驶' },
    { node1: 'train', node2: 'fast', distance: 200, message: '高铁开得非常快' },
    { node1: 'train', node2: 'eco', distance: 250, message: '高铁出行非常环保' },
    { node1: 'bicycle', node2: 'road', distance: 150, message: '自行车在公路上骑行' },
    { node1: 'bicycle', node2: 'slow', distance: 200, message: '自行车骑起来比较慢' },
    { node1: 'bicycle', node2: 'eco', distance: 150, message: '骑自行车非常环保' },
    { node1: 'car', node2: 'eco', distance: 200, message: '新能源汽车越来越环保了' },
  ],
  invalidMessages: {
    'car-sky': '汽车在天上飞？那可是未来的科技！',
    'car-sea': '汽车开进海里？那可就变成潜水艇了！',
    'car-slow': '在高速公路上，汽车可不能像乌龟一样慢哦！',
    'plane-road': '飞机在公路上开？那会造成大堵车的！',
    'plane-sea': '飞机在海里游？那是水上飞机或者潜艇干的活！',
    'plane-slow': '飞机要是飞得慢，那可就掉下来啦！',
    'ship-road': '轮船在公路上开？这可真是陆地行舟！',
    'ship-sky': '轮船在天上飞？那是宇宙飞船吧！',
    'ship-fast': '轮船虽然大，但速度可比不上飞机和汽车！',
    'car-plane': '汽车和飞机？你想造一辆飞行汽车吗！',
    'car-ship': '汽车和轮船？水陆两栖战车申请出战！',
    'plane-ship': '飞机和轮船？航空母舰了解一下！',
    'road-sky': '公路通向天空？那是通天塔吧！',
    'road-sea': '公路建在海里？跨海大桥的桥墩还差不多！',
    'sky-sea': '海天一色很美，但它们是两个不同的地方哦！',
    'fast-slow': '又快又慢？你是在薛定谔的加速吗？',
    'road-fast': '公路跑得快？公路可是静止不动的！',
    'road-slow': '公路很慢？堵车的时候确实感觉公路都停滞了！',
    'sky-fast': '天空飞快？那是云被风吹走啦！',
    'sky-slow': '天空缓慢？时间仿佛静止了！',
    'sea-fast': '海洋飞快？那是海啸来了，快跑！',
    'sea-slow': '海洋缓慢？风平浪静的时候确实很悠闲！',
    'train-sky': '高铁上天？那是银河铁道999！',
    'bicycle-sea': '自行车下海？水下自行车蹬得动吗！',
    'plane-eco': '飞机环保？它的碳排放可不小哦！',
    'bicycle-loud': '自行车很吵？除非你的链条该上油了！',
    'train-sea': '海上高铁？那是《千与千寻》里的场景吧！',
    'ship-track': '轮船开上铁轨？这船长喝多了吧！',
    'bicycle-sky': '自行车上天？E.T.外星人带你飞！',
    'car-track': '汽车开上铁轨？快让开，火车来啦！',
    'eco-loud': '环保又吵闹？这听起来很矛盾呀！',
    'fast-eco': '飞快又环保？那只能是超级高铁了！',
    'track-sky': '天空中的铁轨？过山车都没这么刺激！',
    'track-sea': '海底铁轨？海底隧道还差不多！',
    'car-loud': '汽车很吵？别随便按喇叭扰民啦！',
    'ship-eco': '轮船环保？大型油轮可是很耗油的！',
    'ship-loud': '轮船很吵？汽笛声确实很大，但不是它的主要特征！',
    'train-road': '高铁在公路上开？那马路得被压坏了！',
    'train-slow': '高铁很慢？那还叫什么高铁！',
    'train-loud': '高铁很吵？现在的高铁可是非常安静舒适的！',
    'bicycle-track': '自行车上铁轨？这太危险了，绝对不行！',
    'bicycle-fast': '自行车飞快？除非你是环法自行车赛冠军！',
    'road-eco': '公路环保？公路是用沥青铺的，谈不上环保哦！',
    'road-loud': '公路吵闹？吵闹的是上面的车，不是公路本身！',
    'sky-eco': '天空环保？天空是被保护的对象！',
    'sky-loud': '天空吵闹？打雷的时候确实很吵！',
    'sea-eco': '海洋环保？我们要保护海洋环境！',
    'sea-loud': '海洋吵闹？海浪拍打礁石的声音其实很解压！',
    'track-fast': '铁轨飞快？铁轨可是固定在地上的！',
    'track-slow': '铁轨缓慢？铁轨一动不动！',
    'track-eco': '铁轨环保？铁轨是钢铁做的！',
    'track-loud': '铁轨吵闹？火车经过时铁轨确实会震动发声！',
    'fast-loud': '飞快又吵闹？听起来像是在飙车！',
    'slow-eco': '缓慢又环保？听起来像是在散步！',
    'slow-loud': '缓慢又吵闹？这像是一台坏掉的拖拉机！',
    'train-car': '高铁和汽车？它们在平交道口相遇可得小心！',
    'train-plane': '高铁和飞机？海陆空交通工具大集合！',
    'train-ship': '高铁和轮船？高铁轮渡了解一下！',
    'train-bicycle': '高铁和自行车？你可以带着折叠自行车上高铁！',
    'bicycle-car': '自行车和汽车？在路上要注意避让哦！',
    'bicycle-plane': '自行车和飞机？这速度差得也太多了！',
    'bicycle-ship': '自行车和轮船？你可以骑车去码头坐船！',
    'road-track': '公路和铁轨？它们在道口会有交集！',
    'poop-car': '汽车压到粪便？这车轮得赶紧洗洗了！',
    'poop-plane': '飞机空投粪便？这可是生化武器啊！',
    'poop-ship': '轮船上的粪便？都排到海里喂鱼了吗！',
    'poop-train': '高铁上的粪便？现在的高铁可是有集便器的！',
    'poop-bicycle': '骑自行车压到粪便？今天运气不太好哦！',
    'poop-road': '公路上的粪便？小心踩雷！',
    'poop-sky': '天空掉下粪便？那是鸟儿送你的礼物！',
    'poop-sea': '海里的粪便？鲸鱼的粪便可是海洋的肥料！',
    'poop-track': '铁轨上的粪便？这味道一定很酸爽！',
    'poop-fast': '飞快的粪便？拉肚子的时候确实飞快！',
    'poop-slow': '缓慢的粪便？你是不是便秘了！',
    'poop-eco': '环保的粪便？这可是上好的农家肥！',
    'poop-loud': '吵闹的粪便？放屁的声音确实挺吵的！',
    'glue-car': '用胶水粘汽车？这车怕是纸糊的吧！',
    'glue-plane': '用胶水粘飞机？这飞机谁敢坐啊！',
    'glue-ship': '用胶水粘轮船？下水就得散架！',
    'glue-train': '用胶水粘高铁？这可是个大工程！',
    'glue-bicycle': '用胶水粘自行车？骑两步就得掉轮子！',
    'glue-road': '公路上洒满胶水？所有车都得粘在原地！',
    'glue-sky': '天空被胶水粘住？那是女娲补天用的五彩石吧！',
    'glue-sea': '把海洋粘起来？这胶水得有多大一瓶啊！',
    'glue-track': '铁轨上涂胶水？火车都要被粘住啦！',
    'glue-fast': '飞快的胶水？502胶水干得确实飞快！',
    'glue-slow': '缓慢的胶水？慢干胶需要耐心等待哦！',
    'glue-eco': '环保的胶水？现在很多胶水都是无毒环保的！',
    'glue-loud': '吵闹的胶水？胶水可是安安静静的！',
    'poop-glue': '把粪便和胶水混在一起？你这是在做什么邪恶实验！',
  }
};

const LEVELS = [LEVEL_1, LEVEL_2, LEVEL_3];

const getInvalidMessage = (node1Id: string, node2Id: string, levelData: LevelData) => {
  const key1 = `${node1Id}-${node2Id}`;
  const key2 = `${node2Id}-${node1Id}`;
  
  if (levelData.invalidMessages[key1]) return levelData.invalidMessages[key1];
  if (levelData.invalidMessages[key2]) return levelData.invalidMessages[key2];

  const node1 = levelData.nodes.find(n => n.id === node1Id);
  const node2 = levelData.nodes.find(n => n.id === node2Id);
  if (!node1 || !node2) return '哎呀，连线好像出错了！';

  const name1 = node1.label.split(' ')[1] || node1.label;
  const name2 = node2.label.split(' ')[1] || node2.label;
  return `把${name1}和${name2}连在一起？你的脑洞也太大了吧！`;
};

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const currentLevel = LEVELS[currentLevelIndex];

  const [nodes, setNodes] = useState<NodeData[]>(currentLevel.nodes);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [selectionBox, setSelectionBox] = useState<{ startX: number; startY: number; endX: number; endY: number } | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);

  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dragState = useRef<{ id: string; startX: number; startY: number; initialPositions: Map<string, { x: number; y: number }>; moved: boolean } | null>(null);

  // Reset state when level changes
  useEffect(() => {
    // Calculate bounding box
    const minX = Math.min(...currentLevel.nodes.map(n => n.x));
    const maxX = Math.max(...currentLevel.nodes.map(n => n.x));
    const minY = Math.min(...currentLevel.nodes.map(n => n.y));
    const maxY = Math.max(...currentLevel.nodes.map(n => n.y));

    const bboxCenterX = (minX + maxX) / 2;
    const bboxCenterY = (minY + maxY) / 2;

    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;

    const offsetX = screenCenterX - bboxCenterX;
    const offsetY = screenCenterY - bboxCenterY;

    setNodes(currentLevel.nodes.map(n => ({
      ...n,
      x: n.x + offsetX,
      y: n.y + offsetY
    })));
    setConnections([]);
    setActiveNode(null);
    setDraggingNode(null);
    setShowLevelComplete(false);
    setIsRulesOpen(false);
  }, [currentLevelIndex, currentLevel]);

  const handleCenterNodes = () => {
    setNodes(prevNodes => {
      if (prevNodes.length === 0) return prevNodes;
      const minX = Math.min(...prevNodes.map(n => n.x));
      const maxX = Math.max(...prevNodes.map(n => n.x));
      const minY = Math.min(...prevNodes.map(n => n.y));
      const maxY = Math.max(...prevNodes.map(n => n.y));

      const bboxCenterX = (minX + maxX) / 2;
      const bboxCenterY = (minY + maxY) / 2;

      const screenCenterX = window.innerWidth / 2;
      const screenCenterY = window.innerHeight / 2;

      const offsetX = screenCenterX - bboxCenterX;
      const offsetY = screenCenterY - bboxCenterY;

      return prevNodes.map(n => ({
        ...n,
        x: n.x + offsetX,
        y: n.y + offsetY
      }));
    });
  };

  const showAndSpeak = (text: string) => {
    setToastMessage(text);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      window.speechSynthesis.speak(utterance);
    }
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToastMessage(null), 4000);
  };

  const errorNodes = useMemo(() => {
    const errs = new Set<string>();
    connections.forEach(c => {
      if (c.isError) {
        errs.add(c.source);
        errs.add(c.target);
      }
    });
    return errs;
  }, [connections]);

  const connectionIntensities = useMemo(() => {
    const map = new Map<string, number>();
    connections.forEach(c => {
      if (c.isError) return;
      const n1 = nodes.find(n => n.id === c.source);
      const n2 = nodes.find(n => n.id === c.target);
      if (n1 && n2 && c.optimalDistance) {
        const d = Math.hypot(n2.x - n1.x, n2.y - n1.y);
        const perfectBuffer = Math.max(40, c.optimalDistance * 0.15);
        const dropoffTolerance = Math.max(80, c.optimalDistance * 0.3); 
        
        const diff = Math.abs(d - c.optimalDistance);
        
        let intensity = 1;
        if (diff > perfectBuffer) {
          const excessDiff = diff - perfectBuffer;
          intensity = 1 - (excessDiff / dropoffTolerance);
        }
        
        intensity = Math.max(0, Math.min(1, intensity));
        map.set(c.id, intensity);
      }
    });
    return map;
  }, [connections, nodes]);

  // Check Win Condition
  useEffect(() => {
    if (showLevelComplete) return;

    // Check if ALL valid pairs are connected
    let connectedCount = 0;
    const foundPairs = new Set<typeof currentLevel.validPairs[0]>();
    
    currentLevel.validPairs.forEach(p => {
      const isConnected = connections.some(c => 
        !c.isError && 
        ((c.source === p.node1 && c.target === p.node2) || 
         (c.source === p.node2 && c.target === p.node1))
      );
      if (isConnected) {
        connectedCount++;
        foundPairs.add(p);
      }
    });

    // Allow missing up to 1 pair
    if (connectedCount < currentLevel.validPairs.length - 1) return;

    // Count colors based on individual connections
    let yellowCount = 0;
    let redCount = 0;
    
    const requiredNodes = new Set<string>();
    foundPairs.forEach(p => {
      requiredNodes.add(p.node1);
      requiredNodes.add(p.node2);
    });

    // Check each node's valid connections
    requiredNodes.forEach(nodeId => {
      const validConnections = connections.filter(c => !c.isError && (c.source === nodeId || c.target === nodeId));
      validConnections.forEach(c => {
        const intensity = connectionIntensities.get(c.id) || 0;
        if (intensity <= 0.4) redCount++;
        else if (intensity <= 0.8) yellowCount++;
      });
    });
    
    // Win condition: at most 2 yellow progress bars, 0 red progress bars
    if (redCount === 0 && yellowCount <= 2) {
      setShowLevelComplete(true);
      showAndSpeak(`太棒了！你通过了第 ${currentLevel.id} 关！`);
    }
  }, [connections, nodes, connectionIntensities, showLevelComplete, currentLevel]);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const node = nodes.find(n => n.id === id);
    if (!node) return;

    let currentSelection = selectedNodes;
    if (!selectedNodes.includes(id)) {
      currentSelection = [id];
      setSelectedNodes(currentSelection);
    }

    setDraggingNode(id);
    const initialPositions = new Map<string, { x: number; y: number }>();
    currentSelection.forEach(nodeId => {
      const n = nodes.find(n => n.id === nodeId);
      if (n) initialPositions.set(nodeId, { x: n.x, y: n.y });
    });

    dragState.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      initialPositions,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current) return;
    const { id, startX, startY, initialPositions } = dragState.current;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      dragState.current.moved = true;
    }

    if (dragState.current.moved) {
      setNodes(prev => prev.map(n => {
        if (initialPositions.has(n.id)) {
          const pos = initialPositions.get(n.id)!;
          return { ...n, x: pos.x + dx, y: pos.y + dy };
        }
        return n;
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent, id: string) => {
    if (!dragState.current) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDraggingNode(null);

    if (!dragState.current.moved) {
      setSelectedNodes([]);
      handleNodeClick(id);
    }

    dragState.current = null;
  };

  const handleNodeClick = (id: string) => {
    if (activeNode === null) {
      setActiveNode(id);
    } else if (activeNode === id) {
      setActiveNode(null);
    } else {
      const source = activeNode;
      const target = id;

      const existing = connections.find(c =>
        (c.source === source && c.target === target) ||
        (c.source === target && c.target === source)
      );

      if (existing) {
        setConnections(prev => prev.filter(c => c.id !== existing.id));
        setActiveNode(null);
        return;
      }

      const validPair = currentLevel.validPairs.find(p =>
        (p.node1 === source && p.node2 === target) ||
        (p.node1 === target && p.node2 === source)
      );
      
      const isValid = !!validPair;

      if (isValid && validPair) {
        showAndSpeak(validPair.message);
      } else {
        showAndSpeak(getInvalidMessage(source, target, currentLevel));
      }

      const newConnId = `${source}-${target}-${Date.now()}`;
      const newConn: Connection = { 
        id: newConnId, 
        source, 
        target, 
        isError: !isValid,
        optimalDistance: validPair?.distance
      };

      setConnections(prev => [...prev, newConn]);
      setActiveNode(null);

      if (!isValid) {
        setTimeout(() => {
          setConnections(prev => prev.filter(c => c.id !== newConnId));
        }, 1000);
      }
    }
  };

  const handleContainerPointerDown = (e: React.PointerEvent) => {
    if (e.target === e.currentTarget) {
      setActiveNode(null);
      setMousePos(null);
      
      e.currentTarget.setPointerCapture(e.pointerId);
      setSelectionBox({
        startX: e.clientX,
        startY: e.clientY,
        endX: e.clientX,
        endY: e.clientY
      });
      setSelectedNodes([]);
    }
  };

  const handleContainerPointerMove = (e: React.PointerEvent) => {
    if (activeNode) {
      setMousePos({ x: e.clientX, y: e.clientY });
    } else if (selectionBox) {
      setSelectionBox(prev => ({
        ...prev!,
        endX: e.clientX,
        endY: e.clientY
      }));

      const minX = Math.min(selectionBox.startX, e.clientX);
      const maxX = Math.max(selectionBox.startX, e.clientX);
      const minY = Math.min(selectionBox.startY, e.clientY);
      const maxY = Math.max(selectionBox.startY, e.clientY);

      const newSelectedNodes = nodes.filter(node => {
        return node.x >= minX && node.x <= maxX && node.y >= minY && node.y <= maxY;
      }).map(n => n.id);

      setSelectedNodes(newSelectedNodes);
    }
  };

  const handleContainerPointerUp = (e: React.PointerEvent) => {
    if (selectionBox) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setSelectionBox(null);
    }
  };

  const nextLevel = () => {
    if (currentLevelIndex < LEVELS.length - 1) {
      setCurrentLevelIndex(prev => prev + 1);
    } else {
      showAndSpeak("恭喜你通关了所有关卡！");
      setCurrentLevelIndex(0); // Loop back or show final screen
    }
  };

  return (
    <div
      className="relative w-full h-screen bg-[#f8f9fa] overflow-hidden touch-none"
      style={{
        backgroundImage: 'radial-gradient(#e5e7eb 1.5px, transparent 1.5px)',
        backgroundSize: '30px 30px'
      }}
      onPointerMove={handleContainerPointerMove}
      onPointerDown={handleContainerPointerDown}
      onPointerUp={handleContainerPointerUp}
      onPointerCancel={handleContainerPointerUp}
    >
      {/* Selection Box */}
      {selectionBox && (
        <div
          className="absolute border-2 border-blue-400 bg-blue-400/20 pointer-events-none z-50"
          style={{
            left: Math.min(selectionBox.startX, selectionBox.endX),
            top: Math.min(selectionBox.startY, selectionBox.endY),
            width: Math.abs(selectionBox.endX - selectionBox.startX),
            height: Math.abs(selectionBox.endY - selectionBox.startY),
          }}
        />
      )}

      {/* Rules Toggle Button */}
      <button
        onClick={(e) => { e.stopPropagation(); setIsRulesOpen(true); }}
        className="absolute top-6 left-6 z-40 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-slate-200/60 text-slate-700 font-bold flex items-center gap-2 hover:bg-white transition-colors"
      >
        📖 游戏规则
      </button>

      {/* Center View Button */}
      <button
        onClick={(e) => { e.stopPropagation(); handleCenterNodes(); }}
        className="absolute top-6 right-6 z-40 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-slate-200/60 text-slate-700 font-bold flex items-center gap-2 hover:bg-white transition-colors"
      >
        🎯 居中显示
      </button>

      {/* Rules Slide-out Panel */}
      <div
        className={`absolute top-0 left-0 h-full w-80 bg-white/95 backdrop-blur-md shadow-2xl border-r border-slate-200/60 z-50 transform transition-transform duration-300 ease-in-out ${
          isRulesOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              ✨ 词汇连连看
            </h1>
            <button
              onClick={() => setIsRulesOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 font-bold"
            >
              ✕
            </button>
          </div>
          
          <div className="mb-4">
            <span className="bg-indigo-100 text-indigo-700 text-sm px-3 py-1 rounded-full font-bold">
              第 {currentLevel.id} 关
            </span>
          </div>

          <div className="space-y-4 text-sm text-slate-600 font-medium overflow-y-auto flex-1 pr-2">
            <p>👉 <span className="text-slate-800 font-bold">找出有关联的词汇</span>（如：苹果-红色），点击它们进行连线！目的是找出它们在现实中的语义关联。</p>
            <p>👉 连线后，<span className="text-slate-800 font-bold">根据它们在现实中的关联紧密程度</span>，拖拽调整卡片距离。关系越紧密，距离应该越近！</p>
            <p>👉 进度条颜色代表距离的准确度：<br/>
              <span className="inline-block w-3 h-3 rounded-full bg-emerald-400 mr-1 align-middle"></span>绿色 = 完美<br/>
              <span className="inline-block w-3 h-3 rounded-full bg-amber-400 mr-1 align-middle"></span>黄色 = 接近<br/>
              <span className="inline-block w-3 h-3 rounded-full bg-rose-400 mr-1 align-middle"></span>红色 = 需要调整
            </p>
            <p className="text-indigo-600 font-bold bg-indigo-50 p-3 rounded-xl mt-4">
              🎯 通关条件：找出并连接绝大部分关联（已找到 {connections.filter(c => !c.isError).length}/{currentLevel.validPairs.length}，允许漏掉1个），且连线成功的卡片最多只能有2个黄色进度条，不能有红色进度条。
            </p>
          </div>
        </div>
      </div>

      {/* Clear Button */}
      {connections.length > 0 && !showLevelComplete && (
        <button
          onClick={() => setConnections([])}
          className="absolute bottom-8 right-8 px-6 py-3 bg-white border-2 border-slate-200 rounded-2xl shadow-sm text-slate-600 font-bold text-lg hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all z-30 flex items-center gap-2"
        >
          🗑️ 清除连线
        </button>
      )}

      {/* SVG Lines Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        {activeNode && mousePos && (() => {
          const n1 = nodes.find(n => n.id === activeNode);
          if (!n1) return null;
          return (
            <line
              x1={n1.x} y1={n1.y} x2={mousePos.x} y2={mousePos.y}
              stroke="#cbd5e1"
              strokeWidth={6}
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
          );
        })()}

        {connections.map(c => {
          const n1 = nodes.find(n => n.id === c.source);
          const n2 = nodes.find(n => n.id === c.target);
          if (!n1 || !n2) return null;

          if (c.isError) {
            return (
              <line
                key={c.id}
                x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y}
                stroke="#ef4444"
                strokeWidth={6}
                strokeDasharray="12 12"
                strokeLinecap="round"
                className="animate-pulse"
              />
            );
          }

          return (
            <line
              key={c.id}
              x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y}
              stroke="#34d399"
              strokeWidth={6}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* Nodes Layer */}
      {nodes.map(node => {
        const isError = errorNodes.has(node.id);
        const isActive = activeNode === node.id;
        const isDragging = draggingNode === node.id;
        const validConnections = connections.filter(c => !c.isError && (c.source === node.id || c.target === node.id));
        const hasValidConnection = validConnections.length > 0;

        let baseClass = "absolute rounded-full border-[3px] w-20 h-20 font-bold text-xs cursor-grab active:cursor-grabbing select-none flex items-center justify-center touch-none";
        
        let colorClass = "";
        if (node.category === 'animal') colorClass = "bg-blue-50 border-blue-400 text-blue-800";
        else if (node.category === 'color') colorClass = "bg-amber-50 border-amber-400 text-amber-800";
        else if (node.category === 'trait') colorClass = "bg-pink-50 border-pink-400 text-pink-800";
        else if (node.category === 'plant') colorClass = "bg-emerald-50 border-emerald-400 text-emerald-800";
        else if (node.category === 'food') colorClass = "bg-orange-50 border-orange-400 text-orange-800";
        else if (node.category === 'transport') colorClass = "bg-cyan-50 border-cyan-400 text-cyan-800";
        else if (node.category === 'element') colorClass = "bg-purple-50 border-purple-400 text-purple-800";
        else if (node.category === 'other') colorClass = "bg-slate-50 border-slate-400 text-slate-800";

        let ringClass = "";
        if (isError) ringClass = "ring-4 ring-red-500 border-red-500 animate-pulse";
        else if (isActive) ringClass = "ring-4 ring-indigo-400 border-indigo-400";
        else if (selectedNodes.includes(node.id)) ringClass = "ring-4 ring-blue-300 border-blue-400";

        const isNodeDragging = draggingNode === node.id || (draggingNode && selectedNodes.includes(draggingNode) && selectedNodes.includes(node.id));
        const zIndex = isNodeDragging ? 30 : (isActive || hasValidConnection ? 20 : 10);

        return (
          <div
            key={node.id}
            className={`${baseClass} ${colorClass} ${ringClass}`}
            style={{
              left: node.x,
              top: node.y,
              zIndex,
              boxShadow: isNodeDragging ? '0 12px 20px rgba(0,0,0,0.15)' : '0 4px 6px rgba(0,0,0,0.1)',
              transform: `translate(-50%, -50%) ${isNodeDragging ? 'translateY(-4px) scale(1.05)' : 'scale(1)'}`,
              transition: isNodeDragging ? 'none' : 'box-shadow 0.3s ease, transform 0.2s ease, border-color 0.3s ease'
            }}
            onPointerDown={(e) => handlePointerDown(e, node.id)}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => handlePointerUp(e, node.id)}
            onPointerCancel={(e) => handlePointerUp(e, node.id)}
          >
            <div className="flex flex-col items-center justify-center w-full h-full relative">
              <span className="text-2xl mb-0.5">{node.label.split(' ')[0]}</span>
              <span className="whitespace-nowrap leading-none text-[10px]">{node.label.split(' ')[1] || node.label}</span>
              
              {hasValidConnection && !isError && (
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-12 h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-300/50 shadow-inner flex">
                  {validConnections.map((c, idx) => {
                    const cIntensity = connectionIntensities.get(c.id) || 0;
                    return (
                      <div key={c.id} className="flex-1 h-full relative border-r last:border-r-0 border-slate-300/50">
                        <div
                          className="absolute left-0 top-0 h-full transition-all duration-150 ease-out"
                          style={{
                            width: `${Math.max(5, cIntensity * 100)}%`,
                            backgroundColor: cIntensity > 0.8 ? '#34d399' : cIntensity > 0.4 ? '#fbbf24' : '#f43f5e',
                            boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.1)'
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Toast Message */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="absolute top-8 left-1/2 px-6 py-3 bg-slate-800 text-white font-medium text-lg rounded-full shadow-lg z-50"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level Complete Button */}
      <AnimatePresence>
        {showLevelComplete && (
          <motion.button
            initial={{ scale: 0, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0, y: 50 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={nextLevel}
            className="absolute bottom-8 right-8 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full font-bold text-xl shadow-lg shadow-indigo-200 z-50 flex items-center gap-3 animate-bounce"
          >
            <span>🎉 通关成功！</span>
            <span>{currentLevelIndex < LEVELS.length - 1 ? '下一关 ➡️' : '重新开始 🔄'}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
