// はじめての案内。押す場所を光らせて、その場所だけ押せるようにする
// 要素を足すときは、TIPS に「初めて出会ったときの説明」を必ず足す
(function (g) {
const GUIDE = {};
// sel を光らせて説明する。tap: そこを押すと次へ（無ければ「次へ」ボタン）。pause: 戦闘を止める
const MAIN = [
  { sel: '#top .res', text: '上の数字は、左上から「戦力」「インク」「紙」「しおり」。<br>インクはレベル上げ、紙は進化と必殺技、しおりは仲間を呼ぶのに使います。' },
  { sel: '#menuBtn', tap: true, text: 'ほとんどの機能は、この<b>「メニュー」</b>から行けます。押してください。' },
  { sel: '[data-m=summon]', tap: true, text: 'まずは仲間を増やしましょう。<br><b>「召喚」</b>を押してください。' },
  { sel: '.hero-banner', text: '呼べる仲間は★1〜★3。<br>★が多いほど強く、★3の確定まであと何回かも表示されます。' },
  { sel: '#p10', tap: true, spend: true, text: 'しおりが1000あります。<br><b>「10回」</b>を押してみましょう。<br>最初の10回は、10体目が<b>★3確定</b>です。' },
  { sel: '#show #gok', tap: true, optional: true, top: true, text: '新しい仲間が来ました。同じ仲間が重なると強くなります。<br><b>「OK」</b>を押してください。' },
  { sel: '#nvMenu', tap: true, text: '<b>「メニューへ」</b>で、メニューに戻れます。' },
  { sel: '[data-m=team]', tap: true, text: '次は<b>「仲間」</b>を押して、出撃する5体を決めます。' },
  { sel: '#view .slots', text: '左の2枠が前衛で、敵にねらわれやすい場所。<br>右の3枠は後衛です。' },
  { sel: '#auto-p', tap: true, text: '<b>「おまかせ編成」</b>を押すと、よい組み合わせが入ります。' },
  { sel: '#train', tap: true, spend: true, text: '<b>「まとめて育成」</b>で、インクを使って全員のレベルを上げます。' },
  { sel: '#view .grid [data-id]', tap: true, text: '仲間を1体押すと、くわしい画面になります。' },
  { sel: '#view table.stats', text: '能力の一覧です。<br>属性と「攻撃の型」で、戦い方と見た目が変わります。' },
  { sel: '[data-g=ult]', text: '<b>必殺技</b>は戦闘でゲージがたまると自動で出ます。<br>紙で強くできます。' },
  { sel: '[data-g=evo]', text: 'レベルが上限になったら<b>進化</b>できます。<br>姿も攻撃も、ぐっと派手に強くなります。' },
  { sel: '#back', tap: true, text: '<b>「一覧」</b>で戻りましょう。' },
  { sel: '#nvMenu', tap: true, text: '準備ができました。もう一度<b>「メニューへ」</b>。' },
  { sel: '[data-m=battle]', tap: true, text: '<b>「戦闘」</b>を押してください。' },
  { sel: '[data-g=foe] .power', text: '<b>推奨戦力</b>は、勝ち目がある戦力の目安です。<br>「危険」なら育成や召喚をしてから挑みましょう。' },
  { sel: '[data-g=foe]', text: '出撃の前に、敵の性質と属性が分かります。<br>属性は 紅→翠→蒼→紅 の順に強く、金と紫はお互いに強いです。' },
  { sel: '[data-rw=fast]', tap: true, text: 'あなたの力が<b>改稿</b>。<br>「速い→遅い」を押すと、敵の攻撃が遅くなります。' },
  { sel: '#start', tap: true, text: '<b>「出撃！」</b>を押しましょう。' },
  { sel: '.battle .party', pause: true, text: '仲間は自動で戦います。<br>緑の棒が体力、黄色の棒が<b>必殺ゲージ</b>。満タンで必殺技が出ます。' },
  { sel: '#field', pause: true, tap: true, text: '画面を押すと、必殺ゲージが少しずつたまります。<br>光っている場所を1回押してみましょう。' },
  { sel: '#spd', pause: true, text: 'ここで速さを×1〜×3に変えられます。' },
  { sel: '#skip', pause: true, text: '<b>スキップ</b>はすぐに結果を出し、<b>撤退</b>は途中でやめます。<br>では戦いを見守りましょう。' },
  { sel: '[data-g=back]', tap: true, optional: true, long: true, text: '手に入れたインクや紙で、また強くできます。<br><b>「もどる」</b>を押してください。' },
  { sel: '#nvHome', tap: true, text: '<b>「ホームへ」</b>で、町に戻りましょう。' },
  { sel: '#claim', text: '遊んでいない間も仲間が集めてくれます（最大8時間分）。<br>戻ってきたら「まとめて受取」。町をタップしてもインクが増えます。' },
  { sel: '#toBattle', text: '冒険の続きは、ここの「出撃する」から。左下の「おしらせ」では、今日の予定や更新情報が見られます。' },
  { sel: '#menuBtn', text: '召喚・仲間・図鑑・頼まれごと・設定など、ほかの機能はすべて「メニュー」から。<br>では、よい旅を！' },
];
// 初めてその場面になったときに1回だけ出す
const TIPS = [
  { id: 'helper', sel: '[data-g=helper]', when: () => true, text: '<b>助っ人</b>：毎日替わる3人から1人を選ぶと、今日じゅう編成全体が強くなります。今日のうちは選び直せます。' },
  { id: 'redo', sel: '#redo', when: () => true, text: '最初の召喚が気に入らなければ、最初の戦いに出る前なら<b>何度でもやり直せます</b>。' },
  { id: 'event', sel: '[data-g=event]', when: () => true, text: '<b>週替わりイベント</b>：毎週月曜に、限定のボスが入れ替わります。序・破・急の3段階で、今週の初勝利ごとにしおりと属性のしおり飾りがもらえます。' },
  { id: 'descent', sel: '[data-g=descent]', when: () => true, text: '<b>降臨クエスト</b>：常設の高難度ボスです。初めて倒すと大きなしおりと飾りが手に入り、そのあとも1日3回まで報酬つきで再戦できます。' },
  { id: 'season', sel: '[data-g=season]', when: () => true, text: '<b>季節イベント</b>：春夏秋冬の期間だけ開く限定ボスです。倒すと「季節の栞」が貯まり、交換所で季節限定の仲間と替えられます。期間が終わると栞は消えます。' },
  { id: 'menu', sel: '#menuBtn', when: s => s.cleared >= 1, text: 'ホームの右下の<b>「メニュー」</b>から、召喚・図鑑・予定・設定などすべてに入れます。灰色の項目は、これから追加されます。' },
  { id: 'shop', sel: '[data-m=shop]', when: s => K.shopOpen(s), text: '古書店<b>「余白堂」</b>が開きました。紙で改装すると仲間がずっと強くなり、「頼まれごと」でしおりがもらえます。' },
  { id: 'shopin', sel: '[data-g=shop]', when: () => true, text: '改装は紙で行います。読み進めると上限が上がります。' },
  { id: 'questin', sel: '[data-g=dq]', when: () => true, text: '<b>頼まれごと</b>は、達成するとしおりを受け取れます。日替わりは毎日、週替わりは月曜に新しくなります。' },
  { id: 'power', sel: '[data-g=foe] .power', when: s => s.cleared >= 3, text: '敵の強さが上がりました。<b>推奨戦力</b>を目安に、負けたら周回・巡回の受取・召喚で強くなりましょう。' },
  { id: 'aff', sel: '[data-g=foe]', when: s => s.cleared >= 2, text: '敵の属性に強い仲間を入れると、与えるダメージが1.5倍。戦闘中は「弱点！」と出ます。' },
  { id: 'trait', sel: '[data-g=rw]', when: s => s.cleared >= 3, text: '「敵の情報」の性質と同じ改稿を選ぶと、効果がとても大きくなります。' },
  { id: 'rw2', sel: '[data-g=rw]', when: s => K.maxRewrites(s) >= 2, text: '能力が上がり、改稿を<b>2つ</b>まで選べるようになりました。' },
  { id: 'boss', sel: '#start', when: s => s.cleared % 5 === 4 && s.cleared < K.MAX_STAGE, text: '次は<b>ボス戦</b>。出撃の前に育成と改稿を確かめましょう。' },
  { id: 'hidden', sel: '.btn.secret:not([disabled])', when: () => true, text: '<b>裏の頁</b>が開きました。強い相手ですが、初めて倒すとしおりがたくさん手に入ります。' },
  { id: 'canEvo', sel: '#view .grid .up', when: s => Object.keys(s.chars).some(id => K.canEvolve(s, id)), text: '<b>進化できる仲間</b>がいます。印の付いた仲間を押してみましょう。' },
  { id: 'evoBtn', sel: '#evo:not([disabled])', when: () => true, text: '条件がそろいました。「進化する」で姿と攻撃が変わります。★3は最後に2つの姿から選びます。' },
  { id: 'aw', sel: '#aw', when: () => true, text: '最終進化のあとは<b>覚醒</b>。能力が2倍になり、レベル上限も上がります。覚醒5からは攻撃がさらに派手になります。' },
  { id: 'lb', sel: '#view .slots', when: s => Object.values(s.chars).some(o => o.lb > 0), text: '同じ仲間が重なると<b>限界突破</b>。能力が上がります（★が高いほど大きく伸びます）。' },
  { id: 'pity', sel: '.meter', when: s => s.pity >= 10, text: 'この数だけ召喚すると★3が必ず出ます。本の色は銀→金→虹の順に期待大。虹なら★3確定です。' },
  { id: 'prof', sel: '[data-prof]', when: () => true, text: '図鑑の仲間を押すと<b>人物帳</b>。生い立ちや夢、ないしょの話が読めます。' },
  { id: 'mats', sel: '#mats:not([disabled])', when: () => true, text: '<b>素材の頁</b>が開きました。インクか紙をまとめて手に入れられます。回数は4時間で1回戻り、5回までたまります。' },
  { id: 'matin', sel: '[data-g=mat]', when: () => true, text: '勝つと1回使います。負けや撤退では減りません。' },
  { id: 'trials', sel: '#trials:not([disabled])', when: () => true, text: '<b>特別な頁</b>が開きました。属性や種族が合う仲間が大幅に強くなる戦いで、勝つと<b>しおり飾り</b>が手に入ります。' },
  { id: 'trialin', sel: '[data-g=trial]', when: () => true, text: '行きたい頁を選びます。同じ飾りを重ねて集めると Lv が上がります。' },
  { id: 'charm', sel: '[data-g=charm]', when: s => Object.keys(s.charms).length > 0, text: '<b>しおり飾り</b>は1人1つ。「飾りを選ぶ」で付けられます。仲間の一覧の「飾りおまかせ」でも配れます。' },
  { id: 'press', sel: '#view .slots', when: s => s.cleared >= 2, text: '仲間の札を<b>長押し</b>すると能力が見られます。そのまま指を動かすと、編成の枠へ運べます。' },
  { id: 'revopen', sel: '#revise', when: () => true, text: '全編を読み終えました。<b>改訂版</b>では、仲間と育成を持ったまま最初の頁から書き直せます。押すと、残るものと戻るものを確かめられます。' },
  { id: 'rev', sel: '.stage .edition', when: s => s.rev > 0, text: '改訂版の敵は色が変わって手ごわく、ごほうびは第1版の最後と同じ量です。ボスを初めて倒すと<b>朱墨</b>が手に入ります。' },
  { id: 'revrw', sel: '[data-rw=veil]', when: s => s.rev > 0, text: '新しい性質の改稿です。<b>覆われる</b>敵は必殺以外の傷が半分、<b>怒る</b>敵は体力が半分を切ると強く速くなります。' },
  { id: 'shu', sel: '[data-g=shu]', when: s => s.rev > 0, text: '<b>朱入れ</b>は、覚醒10以上の仲間を朱墨でさらに先の姿にします。対象は24体です。' },
  { id: 'tower', sel: '#tower:not([disabled])', when: () => true, text: '<b>果てなき書庫</b>が開きました。敵は1階ごとに強くなり、どこまでも続きます。どこまで登れるかの記録に挑戦できます。' },
  { id: 'towerin', sel: '[data-g=tower]', when: () => true, text: '10階ごとに<b>条件</b>が替わります。条件に合わせて編成と改稿を組み直しましょう。負けても何も失いません。' },
  { id: 'side', sel: '#side', when: s => K.reach(s) >= 5, text: '素材集め、特別な頁、果てなき書庫、裏の頁は、この<b>寄り道の頁</b>にまとめました。' },
  { id: 'boost', sel: '#boost', when: s => K.reach(s) >= 3, text: '<b>まとめて強化</b>で、編成の全員を一度に育てます。<b>この敵向けおまかせ</b>は、編成と改稿を敵に合わせて決めます。▲は有利、▼は不利の印です。' },
  { id: 'trait', sel: '[data-g=work]', when: () => true, text: '仲間には一人ずつ<b>特性</b>があります。「覆われる」「怒る」などの敵には、対策の特性を持つ仲間（★1・★2にも多い）が活躍します。' },
  { id: 'ult2', sel: '[data-g=ult]', when: () => true, text: '必殺技には<b>13の型</b>があります（単体・全体・連撃・処刑・吸収・凍結・呪い・充填・加速・蘇生・回復・守り・鼓舞）。キャラの詳細で型と効果を確かめて、編成の組み合わせを考えましょう。' },
  { id: 'monthly', sel: '[data-g=fest]', when: () => K.moFest(Date.now()), text: '<b>月例ミニ祭</b>：毎月13〜15日は、戦いで得るインクと紙が1.5倍になります。13〜19日は、その月の限定仲間がピックアップされる「月例召喚」も開きます（召喚の画面）。月例のレギュラー仲間（メクリ・アカシ・カケミ・ハザマ）は、この召喚の間だけ出ます。' },
  { id: 'fest', sel: '[data-g=fest]', when: () => true, text: '<b>祭りの暦</b>：周年・クリスマス・正月・バレンタイン・ハロウィンの期間だけ現れる限定ボスです。「祭」と「大祭」があり、初めて勝つと大きなしおりがもらえます。季節イベントとは別に開きます。' },
  { id: 'extreme', sel: '[data-g=extreme]', when: s => s.ds && s.ds.f.some(x => x), text: '<b>極の頁</b>：降臨のボスを倒すと開く、条件つきの再挑戦です。3人だけ・回復なし・60秒以内、と縛りがあり、ボスは大きく強くなっています。初制覇で大きな報酬、最短の時間が記録されます。' },
  { id: 'limgacha', sel: '.hero-banner', when: () => /限定/.test((document.querySelector('.hero-banner .foot') || {}).textContent || ''), text: '<b>限定召喚</b>：期間だけの特別な召喚です。限定の仲間は、ここでしか出ません。決まった回数まわすと、限定の仲間が必ず出ます。' },
  { id: 'reader', sel: '[data-g=reader]', when: () => true, text: '<b>読者ランク</b>：戦いに勝つたびに経験が貯まり、ランクが上がります。上がるたびに、しおりが届きます。5の倍数のランクで墨、10の倍数で交換ポイントも届きます。初めて倒す相手は経験が3倍です。' },
  { id: 'switch', sel: '[data-g=form]', when: s => Object.keys(s.chars).some(id => K.canSwitch(s, id)), text: '<b>姿の比較と切り替え</b>：★3の最終進化には、攻撃型の姿Aと、体力型で必殺が単体の姿Bがあります。2つを並べて見比べ、いつでも入れ替えられます。1日1回は無料、2回目からは紙がかかります。レベル・覚醒・必殺Lvはそのまま引き継ぎます。' },
  { id: 'mirror', sel: '[data-g=mr]', when: s => K.mrOpen(s), text: '<b>鏡写しの頁</b>：敵が、あなたの編成5人を鏡のように写した姿で出ます（属性・種族・役割・見た目が同じで、能力は序1.8倍・破2.4倍・急2.8倍）。決まった編成を育てきるほど手強い相手です。必殺をためて、前衛と後衛の役割をそろえて挑みましょう。初めて勝つと、栞と朱入れ墨、称号がもらえます。' },
  { id: 'bench', sel: '[data-g=bn]', when: s => K.bnOpen(s), text: '<b>控えの頁</b>：編成の仲間のレベル・必殺・覚醒が、段ごとの上限までに揃います。育てた控えも、育てきった5人と同じ土俵で戦えます。控えを上限まで育てて挑みましょう。' },
  { id: 'dstier', sel: '[data-g=descent]', when: s => s.ds && s.ds.f.some(x => x), text: '<b>降臨の難度</b>：降臨は「通常・激・極・絶」の4段階。倒すと次の難度が開きます。激・極・絶の初撃破で、全員に効く「刻印」と「称号」、極からは金のしおり飾りが手に入ります。絶は、極の頁と並ぶ最高難度です。' },
  { id: 'launch', sel: '[data-g=launch]', when: () => true, text: '<b>配信記念</b>：配信から14日のあいだ、毎日ごほうびが届きます。召喚の頁では、毎日1回、無料の10連が引けます。' },
  { id: 'intro', sel: '[data-g=intro]', when: () => true, text: '<b>はじめの七日</b>：始めて七日のあいだ、毎日ひとつずつ開く目標です。達成したら「受け取る」を押します。すべて受け取ると、さらにごほうび。' },
  { id: 'ssyear', sel: '[data-g=ssyear]', when: () => true, text: '<b>年版ボス</b>：序・破・急をすべて倒すと現れる、二年目のボスです。色が変わり、新しい大技を使い、約3倍強くなっています。最短の戦闘時間が「年の記録」に残ります。' },
  { id: 'ssinter', sel: '[data-g=ssinter]', when: () => true, text: '<b>季節の幕間</b>：季節ごとの短い話です。どれか一度勝つ・3段階すべて勝つ・年版を倒す、の順に一話ずつ開きます。' },
  { id: 'inter', sel: '[data-g=inter]', when: () => true, text: '<b>幕間</b>：仲間ひとりずつの短い話です。入手・最初の進化・最後の姿で、一話ずつ開きます。初めて読むと、しおりがもらえます。' },
  { id: 'preset', sel: '.presets', when: s => s.cleared >= 5, text: '<b>編成の保存</b>：いまの5人を3組まで残せます。「保存」で記録、「呼ぶ」で入れ替え。ボス用・周回用など使い分けに。' },
  { id: 'gp', sel: '#gpline', when: () => true, text: '<b>交換ポイント</b>：召喚するたびに貯まります（10回で約100pt、出た仲間の★が高いほど多い）。交換所で、いま開いている召喚の仲間と替えられます。たくさん引いても出なかったときの救済です。インクや紙にも替えられます。' },
  { id: 'rates', sel: '#rtbtn', when: () => true, text: '<b>提供割合</b>：召喚で出る仲間ごとの確率が見られます。限定の召喚では、限定の仲間が一番上に出ます。' },
  { id: 'xchg', sel: '#xchg', when: () => true, text: '<b>交換所</b>：貯めた交換ポイントで、限定の仲間を指名して迎えられます（期間内は約1万pt、期間外は3倍）。召喚に出る仲間との交換や、インク・紙への交換もできます。たくさん引いても出なかったときの救済です。' },
  { id: 'safebar', sel: '.safebar', when: () => true, text: '<b>安全圏</b>：棒が右の白い線まで届くと「余裕」です。「あと戦力＋◯」で、あとどれだけ育てれば安心か分かります。負けたときは、理由のヒントも出ます。' },
  { id: 'obadge', sel: '.obadge', when: () => true, text: '<b>入手の印</b>：図鑑の「限定」「報酬専用」などの印は、その仲間の入り口を表します。人物帳の「戦いの記録」にも入手経路が出ます。' },
  { id: 'goal', sel: '#goal', when: s => s.cleared >= 1, text: '<b>次の目標</b>：いま一番近いやることを1つだけ教えます。押すと、そこへ飛びます。戦闘のあとにも出ます。' },
  { id: 'skill', sel: '[data-g=skill]', when: () => true, text: '<b>添え書き</b>：仲間ひとりずつが持つ小技です。条件がそろうと戦闘中に自動で出て、立ち絵が一瞬すべり込みます。進化すると強くなり、朱入れではさらに強くなります。特性とは別です。' },
  { id: 'front', sel: '[data-g=skill]', when: () => true, text: '<b>前衛の攻撃役</b>：前の2枠に置いた攻撃役は、攻撃が速く強くなります。そのぶん敵の攻撃が前に集まるので、倒れやすくなります。守りの仲間と組み合わせて並べましょう。' },
  { id: 'hidally', sel: '[data-h]', when: s => s.cleared >= 20, text: '<b>裏の頁の仲間</b>：裏の頁のボスを初めて倒すと、そのボスの仲間版（★3）が加わります。仲間になったあとの再戦は、1日1回「かけら」がもらえます。' },
  { id: 'frag', sel: '[data-g=descent]', when: s => (D.DESCENTS.some(e => e.avatar && s.chars[e.avatar]) || D.HIDDEN.some(h => h.ally && s.chars[h.ally])), text: '<b>かけら</b>：降臨の化身や裏の頁の仲間は、降臨・裏の頁を倒すと「かけら」がたまり、必要数に届くと自動で限界突破します。必要数は段が上がるほど増えます。降臨は、その日の最初の勝利だけ全量、2回目以降は半分です。' },
  { id: 'wdweek', sel: '[data-g=wd]', when: () => [0, 6].includes(new Date().getDay()), text: '<b>週末の曜日の頁</b>：土日は全属性が開きます。属性ごとに、その日の最初の1回は報酬が1.5倍、同じ日の2回目以降は1.2倍です。' },
  { id: 'ssrebuy', sel: '[data-g=season]', when: s => D.SEASONS.some(x => x.chars.some(id => s.chars[id])), text: '<b>重ね交換</b>：季節の交換所では、持っている限定の仲間を、もう一度交換して限界突破できます。重ねるほど必要な栞が増えます。' },
  { id: 'link', sel: '.battle .party', when: s => K.reach(s) >= K.LINK_OPEN, text: '<b>連筆</b>：必殺のあと、同じ属性か同じ種族の仲間が順に追撃でつながります（最大4人）。3人つながると最後に全体へ「大団円」。属性や種族をそろえて編成すると伸びます。' },
  { id: 'doodle', sel: '#ink', when: s => K.reach(s) >= K.DOODLE_OPEN, text: '<b>余白の落書き</b>：戦闘中に画面をなぞると技が出ます。横になぞる＝一文字（敵全体）、縦＝縦書き（一番大きな敵）、丸く囲む＝円相（回復と必殺ため）。墨は時間でたまります。' },
  { id: 'hero', sel: '#hero:not([disabled])', when: () => true, text: '主人公の力<b>「書き換え」</b>が使えます。押すと敵が4秒止まり、味方が回復して必殺がたまります。ここぞの場面で使いましょう。' },
  { id: 'expl', sel: '[data-g=expl]', when: () => true, text: '<b>探索所</b>：編成にいない仲間を送り出すと、4時間後にインク・紙・しおり飾りを持ち帰ります。' },
  { id: 'swarm', sel: '#swarm:not([disabled])', when: () => true, text: '<b>群れの頁</b>：小さな敵が30体、波で押し寄せます。必殺でまとめて倒す爽快な戦いです。最短記録も残ります。' },
  { id: 'nightmare', sel: '[data-g=diff] [data-diff="3"]:not([disabled])', when: () => true, text: '<b>NIGHTMARE</b>：VERY HARDで読み終えたステージに挑める、最上位の難度です。敵は200倍。育てきった編成と改稿が試されます。初めて勝つと、しおりと朱入れ墨が届きます。' },
  { id: 'diff', sel: '[data-g=diff] [data-diff="1"]:not([disabled])', when: () => true, text: '読み終えたステージは、<b>HARD</b>で再挑戦できます。敵がずっと強くなる代わりに、ごほうびが増えます。さらに<b>VERY HARD</b>も。' },
  { id: 'rank', sel: '[data-m=profile]', when: s => K.heroRank(s) >= 1, text: 'あなたの能力が成長しました。ここで次の段階を確かめられます。' },
];
GUIDE.MAIN = MAIN; GUIDE.TIPS = TIPS;
let steps = null, at = 0, replay = false, onEnd = null, timer = 0, layer = null, shownStep = null, lostAt = 0, target = null, host;
// 扉の演出が出ているあいだは待つ
const carded = () => { const c = document.querySelector('#scard'); return !!c && !c.hidden; };
const q = sel => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length);
GUIDE.init = h => { host = h; };
GUIDE.active = () => !!steps;
GUIDE.paused = () => !!(steps && steps[at] && steps[at].pause);
function build() {
  if (layer) return;
  layer = document.createElement('div'); layer.id = 'guide'; layer.hidden = true;
  layer.innerHTML = '<div class="hole"></div><div class="finger">👆</div><div class="bubble"><div class="msg"></div><div class="row"><button class="end">案内を終わる</button><span class="grow"></span><button class="btn pri small next">次へ</button></div></div>';
  document.body.appendChild(layer);
  layer.querySelector('.next').onclick = () => advance();
  layer.querySelector('.end').onclick = () => finish();
}
const isTap = s => s.tap && !(s.spend && replay) && !(target && target.disabled);
function advance() { at++; shownStep = null; target = null; lostAt = 0; if (layer) layer.hidden = true; if (steps && at >= steps.length) finish(); else update(); }
function finish() {
  const done = onEnd; steps = null; onEnd = null; target = null; shownStep = null; clearInterval(timer); if (layer) layer.hidden = true; done && done();
}
function update() {
  if (!steps) return;
  const s = steps[at], el = q(s.sel);
  let usable = false;
  if (el) {
    if (shownStep !== s) el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    // ほかの画面が上にかぶさっていないか（案内の部品は当たり判定から外す）
    layer.style.visibility = 'hidden';
    const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
    layer.style.visibility = '';
    usable = !!top && (el === top || el.contains(top));
  }
  if (!usable) {
    layer.hidden = true; target = null;
    // 話や演出の途中は待つ。どこにも見当たらないまま時間がたったら先へ
    const busy = carded() || !document.querySelector('#overlay').hidden || (document.querySelector('#show') && !document.querySelector('#show').hidden) || (s.long && document.querySelector('.battle'));
    if (busy) lostAt = 0;
    else if (!lostAt) lostAt = Date.now();
    else if (Date.now() - lostAt > (s.optional ? 1500 : 5000)) { if (s.optional) advance(); else finish(); }
    return;
  }
  lostAt = 0; target = el; shownStep = s;
  const r = el.getBoundingClientRect(), hole = layer.querySelector('.hole'), bubble = layer.querySelector('.bubble'), finger = layer.querySelector('.finger');
  layer.hidden = false;
  layer.querySelector('.msg').innerHTML = s.text;
  const tap = isTap(s);
  layer.querySelector('.next').hidden = tap;
  layer.querySelector('.next').textContent = at === steps.length - 1 ? 'わかった' : '次へ';
  layer.querySelector('.end').hidden = steps.length === 1;
  Object.assign(hole.style, { left: r.left - 4 + 'px', top: r.top - 4 + 'px', width: r.width + 8 + 'px', height: r.height + 8 + 'px' });
  const below = r.top + r.height / 2 < innerHeight / 2, bh = bubble.offsetHeight;
  // 光る場所が画面の大部分のときは、説明を中に重ねる
  let y = below ? r.bottom + (tap ? 46 : 14) : r.top - bh - (tap ? 46 : 14);
  y = Math.max(8, Math.min(innerHeight - bh - 8, y));
  if (r.height > innerHeight * .5) y = r.top + 56;
  if (s.top) y = 8;
  bubble.style.top = y + 'px';
  finger.hidden = !tap;
  finger.classList.toggle('down', !below);
  Object.assign(finger.style, { left: Math.min(innerWidth - 44, r.left + r.width / 2 - 18) + 'px', top: (r.height > innerHeight * .5 ? r.top + r.height * .55 : below ? r.bottom + 2 : r.top - 42) + 'px' });
}
// 光っている場所と説明の中だけ押せるようにする
function guard(e) {
  if (!steps || !layer || layer.hidden || !target) return;
  if (e.target.closest && e.target.closest('#guide .bubble')) return;
  const s = steps[at];
  if (isTap(s) && target.contains(e.target)) { if (e.type === 'click') setTimeout(() => { if (steps && steps[at] === s) advance(); }, 30); return; }
  e.stopPropagation(); e.preventDefault();
}
if (typeof document !== 'undefined') ['click', 'pointerdown'].forEach(t => document.addEventListener(t, guard, true));
function run(list, end) { build(); steps = list; at = 0; onEnd = end; shownStep = null; lostAt = 0; clearInterval(timer); timer = setInterval(update, 150); }
// はじめての案内。again: 見直し（しおりやインクは使わせない）
GUIDE.start = again => { replay = !!again; run(MAIN, () => { const S = host.state(); S.seen.tut = 1; host.save(); }); };
GUIDE.stop = () => { onEnd = null; finish(); };
// 画面を描いたあとに呼ぶ。初めての場面があれば1つだけ説明する
GUIDE.check = () => {
  if (steps || !host || carded()) return;
  const S = host.state(); if (!S.hero || !S.seen.tut) return;
  if (!document.querySelector('#overlay').hidden || (document.querySelector('#show') && !document.querySelector('#show').hidden)) return;
  const tip = TIPS.find(t => !S.seen['tip_' + t.id] && t.when(S) && q(t.sel));
  if (!tip) return;
  replay = false;
  run([tip], () => { S.seen['tip_' + tip.id] = 1; host.save(); });
};
g.GUIDE = GUIDE;
})(window);
