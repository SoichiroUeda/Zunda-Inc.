/**
 * Rism プライベートβ 終わりのアンケート：Google フォームを作るスクリプト（Google Apps Script）
 *
 * 中身は beta_end_survey.md v5 の 3 章（フォームの設定）と 4 章（質問・セクションと移動先）のとおり。
 *
 * 使い方
 * 1. プロジェクト用の Gmail（rism.app.68j@gmail.com）でログインして、https://script.google.com を開く
 * 2. 「新しいプロジェクト」を作り、最初から入っている文を全部消して、このファイルの中身を全部貼って保存する
 * 3. 下の「設定」の JAN_FORM_URL に、1 月のテストの申し込みフォームの URL を入れる（まだなら空のままでよい。
 *    あとでフォームの「設定」→「プレゼンテーション」→「確認メッセージ」で直せる）
 * 4. 上の関数の選択欄で「createSurveyForm」を選んで「実行」を押す。初めてのときは Google のアカウントの許可を求められるので、
 *    プロジェクト用の Gmail で許可する（「このアプリは確認されていません」と出たら「詳細」→「（安全ではないページ）に移動」）
 * 5. 下の「実行ログ」に、フォームの編集用の URL と、回答用の URL が出る。編集用の URL を開いて中身を確かめる
 * 6. A3 の選択肢ごとに試しに答えて、行き先が合っているかを確かめる。確かめたら、「回答」タブで試しの回答を全部消す
 *
 * 実行するたびに、新しいフォームが 1 つできる（前のフォームは消えない）。作り直したときは、いらないほうを Google ドライブでゴミ箱に入れる。
 * このファイルには、テスターの情報は入っていない。
 */

// ===== 設定 =====
const FORM_TITLE = 'Rism プライベートβ 終わりのアンケート';
const DEADLINE_TEXT = '12 月 28 日（月）23:59';
const JAN_FORM_URL = ''; // 1 月のテストの申し込みフォームの URL（まだなら空のまま）
const MAKE_SHEET = true;  // true なら、回答の表（スプレッドシート）も一緒に作る

// ===== 本体 =====

function createSurveyForm() {
  const form = FormApp.create(FORM_TITLE);

  // --- フォームの設定（beta_end_survey.md 3 章） ---
  form.setDescription([
    'Rism のプライベートβにご協力いただき、ありがとうございました。テストの感想を教えてください（5〜7 分ほど）。あまり使わなかった方の感想も、とても大事な参考になります。',
    '・答えはテスター番号といっしょに保存し、アプリの記録と合わせて、Rism をよくするためだけに使います。名前やメールアドレスは聞きません。',
    '・答えたくない質問は飛ばしてかまいません。',
    '・締め切り：' + DEADLINE_TEXT,
  ].join('\n'));
  setNoEmail_(form);
  form.setLimitOneResponsePerUser(false); // 1 回に限るには Google へのログインが要るため、限らない
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setProgressBar(true);
  form.setConfirmationMessage(confirmationText_());

  // --- セクション 1：A. あなたについて（全員） ---
  form.addTextItem()
    .setTitle('A1. テスター番号（3 桁）')
    .setHelpText('アプリの設定画面か、番号のメールで確かめられます。わからなければ「なし」と書いてください。')
    .setRequired(true);
  choice_(form, 'A2. 使ったスマホ', ['iPhone', 'Android']);
  const a3 = form.addMultipleChoiceItem()
    .setTitle('A3. テストの期間中、Rism をどれくらい開きましたか')
    .setRequired(true);
  // A3 の選択肢と行き先は、セクションを全部作ってから付ける（下）

  // --- セクション 2：B. 睡眠と日中のこと（よく使った人） ---
  const pageB = form.addPageBreakItem().setTitle('B. 睡眠と日中のこと');
  levels_(form, 'B1. ここ 1 週間の、日中の眠気', 'とても眠い', 'まったく眠くない');
  levels_(form, 'B2. ここ 1 週間の、日中の集中力', 'まったく集中できない', 'とても集中できる');
  choice_(form, 'B3. Rism を使う前と比べて、寝る時刻は', ['早くなった', '少し早くなった', '変わらない', '少し遅くなった', '遅くなった', 'わからない']);
  choice_(form, 'B4. Rism を使う前と比べて、日中の眠気は', ['減った', '少し減った', '変わらない', '少し増えた', '増えた', 'わからない']);
  levels_(form, 'B5. 「この時刻までに寝る」を守るのに、Rism は役に立ちましたか', 'まったく役に立たなかった', 'とても役に立った');
  checkbox_(form, 'B6. 寝る時刻を守れなかった日に、多かった理由（いくつでも）',
    ['課題・勉強', 'スマホ・動画・ゲーム', '友だち・サークル・バイト', '寝つけなかった', '予定どおりに進まなかった'], true, 0);

  // --- セクション 3：C. アプリを使ってみて（使った人） ---
  const pageC = form.addPageBreakItem().setTitle('C. アプリを使ってみて');
  scale_(form, 'C1. Rism 全体の満足度', 1, 5, 'とても不満', 'とても満足');
  checkbox_(form, 'C2. 役に立った機能（いくつでも）', [
    '今日のタイムライン（予定とタスクの並び）',
    '時間割の授業が自動で入る',
    '「この時刻までに寝る」（限界時刻）の表示',
    '限界時刻の通知',
    '「あと少し起きていたい」の AI との相談',
    '「今は○○の時間です」のカード',
    '締め切りのあるタスクの一覧',
    '翌朝の記録',
    '寝る前後の振り返りの質問',
    '特になし',
  ], false, 0);
  paragraph_(form, 'C3. 使いにくかった所、わかりにくかった所');
  choice_(form, 'C4. 「あと少し起きていたい」で AI と相談した人へ：AI の答え（短くする・明日に回すなどの案）はどうでしたか',
    ['使わなかった', '役に立った', '少し役に立った', 'あまり役に立たなかった']);
  paragraph_(form, 'C4 の理由があれば');
  paragraph_(form, 'C5. 動かなかった、おかしかった所（いつ・どの画面で・何をしたら）');

  // --- セクション 4：E. あまり使わなかった理由（少し使った人） ---
  const eHelp = '使わなかったことは、まったく問題ありません。どこでつまずいたかを知りたいので、正直に教えてください。';
  const pageE4 = form.addPageBreakItem().setTitle('E. あまり使わなかった理由').setHelpText(eHelp);
  addE1E2_(form);

  // --- セクション 5：E. あまり使わなかった理由（ほとんど使わなかった人） ---
  const pageE5 = form.addPageBreakItem().setTitle('E. あまり使わなかった理由').setHelpText(eHelp);
  addE1E2_(form);
  choice_(form, 'E3. どこでやめましたか',
    ['アプリを入れなかった', '入れたが、最初の設定の途中でやめた', '設定はしたが、ほとんど開かなかった']);

  // --- セクション 6：V. Rism の価値（全員） ---
  const pageV = form.addPageBreakItem().setTitle('V. Rism の価値')
    .setHelpText('使った方も、あまり使わなかった方も、思ったとおりに答えてください。');
  paragraph_(form, 'V1. Rism は、だれが・どんなときに・何のために使うアプリだと思いましたか（ひとことで）');
  scale_(form, 'V2. Rism を使って（使おうとして）、「これを使うと自分の何がよくなるのか」がわかりましたか', 1, 5, 'まったくわからなかった', 'よくわかった');
  checkbox_(form, 'V3. 次のうち、あなたが「使ってみたい」と思える理由になりそうなもの（3 つまで）', [
    '寝る時刻が決まって、夜ふかしが減る',
    '課題や家事を、寝る前に終わらせる段取りを組んでくれる',
    '予定とタスクから、1 日の計画を自動で作ってくれる',
    '「今日はここまでにしよう」の判断を AI が手伝ってくれる',
    '睡眠や生活の変化が、記録やグラフでわかる',
    '睡眠の研究にもとづく方法を教えてくれる',
    '朝の目覚めや日中の調子がよくなる',
    '友だちと一緒に続けられる',
    'どれも理由にならない',
  ], false, 3);
  choice_(form, 'V4. 「なぜその時刻に寝るとよいのか」など、睡眠の研究にもとづく理由や方法が、アプリの中で説明されていたら、使いたい気持ちは変わりますか',
    ['上がる', '少し上がる', '変わらない', '下がる']);
  paragraph_(form, 'V5. Rism を「使い続けたい」と思えるためには、何がいちばん足りないと思いますか');

  // --- セクション 7：D. これから（全員） ---
  const pageD = form.addPageBreakItem().setTitle('D. これから');
  checkbox_(form, 'D1. あったらいちばん使いたい機能（3 つまで）', [
    '通学の時間もタイムラインに出す',
    'タスクをドラッグで並べ替える',
    '寝た時刻や目覚めの記録をグラフで見る',
    '「今日しんどいから緩めにして」「明日までにレポート 2 時間」のように、文章で AI に頼む',
    '締め切りのあるタスクを、空き時間に自動で入れる',
    'タスクが延びたときに、巻き返しの案を出す',
    'タスクを始める少し前の通知',
    '実際にかかった時間を覚えて、次から所要時間に使う',
    'スマホのカレンダーの予定を読み込む',
    'Google・Apple のアカウントで記録を引き継ぐ（機種変更など）',
    'よく眠るためのヒント',
  ], false, 3);
  paragraph_(form, 'D2. ほかに欲しい機能や、こうなったら使い続けたい、ということ');
  scale_(form, 'D3. Rism を友だちにすすめたいと思いますか', 0, 10, 'まったく思わない', 'とても思う');
  choice_(form, 'D4. 1 月には、新しい機能を入れてパワーアップした Rism で、新しいテスト（1/4〜1/24 ごろ）を行います。参加したいですか', ['参加したい', '迷っている', '参加しない'])
    .setHelpText('ここで「参加したい」を選んでも、必ず申し込まなければならないわけではありません。参加する場合は、送信のあとの画面とメールでご案内するフォームから申し込んでください。');
  paragraph_(form, 'D5. ほかに、なんでも');

  // --- 行き先（beta_end_survey.md 4.1 の表） ---
  // A3 の答えで分ける
  a3.setChoices([
    a3.createChoice('ほぼ毎日', pageB),
    a3.createChoice('週に 4〜5 日', pageB),
    a3.createChoice('週に 1〜3 日', pageE4),
    a3.createChoice('ほとんど開かなかった', pageE5),
    a3.createChoice('アプリを入れなかった', pageE5),
  ]);
  // 「区切り.setGoToPage」は、その区切りの「前のセクション」を終えたときの行き先
  pageC.setGoToPage(FormApp.PageNavigationType.CONTINUE); // B のあと → C
  pageE4.setGoToPage(pageV);                               // C のあと → V
  pageE5.setGoToPage(pageC);                               // E（少し使った人）のあと → C
  pageV.setGoToPage(FormApp.PageNavigationType.CONTINUE);  // E（ほとんど使わなかった人）のあと → V
  pageD.setGoToPage(FormApp.PageNavigationType.CONTINUE);  // V のあと → D（D のあとは送信）

  // --- 回答の表 ---
  if (MAKE_SHEET) {
    const ss = SpreadsheetApp.create(FORM_TITLE + '（回答）');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    Logger.log('回答の表：%s', ss.getUrl());
  }

  Logger.log('フォームの編集用の URL：%s', form.getEditUrl());
  Logger.log('回答用の URL（テスターに送る）：%s', form.getPublishedUrl());
  if (!JAN_FORM_URL) {
    Logger.log('JAN_FORM_URL が空なので、送信のあとの画面に申し込みのフォームの URL が入っていません。フォームの「設定」→「プレゼンテーション」→「確認メッセージ」で直してください。');
  }
}

// ===== 部品 =====

function addE1E2_(form) {
  checkbox_(form, 'E1. あまり使わなかった理由（いくつでも）', [
    '何のためのアプリか、使うと何がよくなるのかが、よくわからなかった',
    '使う理由・きっかけがなかった',
    'アプリを入れる・最初の設定が面倒だった',
    '予定やタスクを入れるのが面倒だった',
    '使い方がわからなかった',
    '開くのを忘れた・習慣にならなかった',
    '自分の生活に合わなかった（予定が日によって違う、など）',
    '動かなかった・不具合があった',
    '忙しかった',
  ], true, 0);
  paragraph_(form, 'E2. どうなっていたら、使っていたと思いますか');
}

function choice_(form, title, choices) {
  return form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices);
}

function checkbox_(form, title, choices, other, atMost) {
  const item = form.addCheckboxItem().setTitle(title).setChoiceValues(choices);
  if (other) item.showOtherOption(true);
  if (atMost > 0) {
    item.setValidation(FormApp.createCheckboxValidation()
      .setHelpText(atMost + ' つまで選んでください')
      .requireSelectAtMost(atMost)
      .build());
  }
  return item;
}

/** 1〜5 と「わからない」の選択（目盛りには「わからない」を足せないため） */
function levels_(form, title, lowLabel, highLabel) {
  return choice_(form, title, ['1：' + lowLabel, '2', '3', '4', '5：' + highLabel, 'わからない']);
}

function scale_(form, title, low, high, lowLabel, highLabel) {
  return form.addScaleItem().setTitle(title).setBounds(low, high).setLabels(lowLabel, highLabel);
}

function paragraph_(form, title) {
  return form.addParagraphTextItem().setTitle(title);
}

function setNoEmail_(form) {
  // メールアドレスを集めない（新しい設定の名前と、古い設定の名前の両方を試す）
  try {
    form.setEmailCollectionType(FormApp.EmailCollectionType.DO_NOT_COLLECT);
  } catch (e) {
    form.setCollectEmail(false);
  }
}

function confirmationText_() {
  const lines = ['ご回答ありがとうございました。'];
  if (JAN_FORM_URL) {
    lines.push('1 月のテストに参加したい方は、こちらから申し込んでください：' + JAN_FORM_URL);
    lines.push('（同意書が新しくなるため、プライベートβに参加した方も、もう一度申し込みをお願いします）');
  }
  return lines.join('\n');
}
