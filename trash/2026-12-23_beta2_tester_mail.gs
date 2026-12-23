/**
 * Rism 1 月のテスト：テスター番号を決めて、申し込んだ人にメールで送るスクリプト（Google Apps Script）
 *
 * 11 月の募集で使った beta_tester_mail.gs の 1 月版。「使う前」の記録はとらないので、その部分を外した。
 * 12 月のテストに参加した人が、前のテスター番号を書いてくれたら、その番号をそのまま使う。
 *
 * 使い方（くわしくは beta2_tester_recruit.md の 5 章）
 * 1. プロジェクト用の Gmail（rism.app.68j@gmail.com）で、新しい申し込みフォームを作る
 *    （12 月のテストの申し込みの表は使わない。12/31 までにメールアドレスを消す約束のため）
 * 2. フォームの「回答」→「スプレッドシートにリンク」で、回答の表を作る
 * 3. 表の「拡張機能」→「Apps Script」を開き、このファイルの中身を全部貼って保存する
 * 4. 関数「preview」を実行して、ログ（実行ログ）で送る内容を確かめる（まだ送らない）
 * 5. 関数「sendNumbers」を実行して送る。送った行には「送信日時」が入り、2 回目は送らない
 *
 * このファイルには、テスターの情報は入っていない（回答の表の中にだけある）。
 */

// ===== 設定 =====
const FIRST_NUMBER = 201; // 新しい人の最初のテスター番号（12 月のテストは 101 から）
const OLD_MIN = 101;      // 12 月のテストの番号の範囲（この範囲の番号を書いた人は、その番号を使う）
const OLD_MAX = 199;
const SENDER_NAME = 'Rism プロジェクト';
const CONTACT = 'rism.app.68j@gmail.com';
const START_TEXT = '1 月 4 日（月）'; // アプリを配る日
const END_TEXT = '1 月 24 日（日）';  // テストの終わり
const DELETE_TEXT = '2027 年 2 月 28 日'; // メールアドレスを消す日（同意書 v10 の 3 章の 5）

// 回答の表の見出し（フォームの質問の文に、この言葉が含まれている列を探す）
const COL_EMAIL = '連絡用のメールアドレス';
const COL_PHONE = '使っているスマホ';
const COL_ANDROID_EMAIL = 'Google アカウント';
const COL_OLD_NUMBER = '12 月のテスト';
// スクリプトが足す列（見出しがこの文字とまったく同じ列を探す）
const COL_NUMBER = 'テスター番号';
const COL_SENT = '送信日時';
const COL_NOTE = 'メモ（スクリプト）';

// ===== 本体 =====

/** 送る内容を確かめるだけ（送らない）。番号もまだ書き込まない。 */
function preview() {
  run_(false);
}

/** 番号を書き込み、まだ送っていない人にメールを送る。 */
function sendNumbers() {
  run_(true);
}

function run_(send) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const cols = findColumns_(sheet);
  const values = sheet.getDataRange().getValues();
  const seen = {};
  const usedNumbers = usedNumbers_(values, cols.number);
  let next = nextNumber_(values, cols.number);
  let count = 0;

  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const email = String(row[cols.email] || '').trim().toLowerCase();
    const sent = row[cols.sent];
    if (!email) continue;

    if (seen[email]) {
      if (send && !sent) sheet.getRange(r + 1, cols.note + 1).setValue('同じアドレスの申し込みがほかの行にあるので送らない');
      Logger.log('（重複のため送らない）%s 行目：%s', r + 1, email);
      continue;
    }
    seen[email] = true;
    if (sent) continue;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (send) sheet.getRange(r + 1, cols.note + 1).setValue('メールアドレスの形が正しくないので送らない');
      Logger.log('（アドレスの形が正しくないため送らない）%s 行目：%s', r + 1, email);
      continue;
    }

    let number = row[cols.number];
    let reused = false;
    if (!number) {
      const old = cols.oldNumber === -1 ? NaN : Number(String(row[cols.oldNumber] || '').trim());
      if (Number.isInteger(old) && old >= OLD_MIN && old <= OLD_MAX && !usedNumbers[old]) {
        number = old;
        reused = true;
      } else {
        if (cols.oldNumber !== -1 && String(row[cols.oldNumber] || '').trim() && send) {
          sheet.getRange(r + 1, cols.note + 1).setValue('前の番号が範囲外か、ほかの行で使われているので、新しい番号にした');
        }
        while (usedNumbers[next]) next++;
        number = next++;
      }
      usedNumbers[number] = true;
      if (send) sheet.getRange(r + 1, cols.number + 1).setValue(number);
    } else {
      reused = Number(number) >= OLD_MIN && Number(number) <= OLD_MAX;
    }

    const isAndroid = String(row[cols.phone] || '').indexOf('Android') !== -1;
    const mail = buildMail_(email, number, isAndroid, reused);

    if (send) {
      if (MailApp.getRemainingDailyQuota() < 1) {
        Logger.log('今日送れる数の上限に達しました。明日もう一度 sendNumbers を実行してください。');
        break;
      }
      MailApp.sendEmail(mail);
      sheet.getRange(r + 1, cols.sent + 1)
        .setValue(Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm'));
    }
    Logger.log('--- %s 行目（%s）---\n宛先：%s\n件名：%s\n\n%s', r + 1, send ? '送信' : '確認のみ', mail.to, mail.subject, mail.body);
    count++;
  }
  Logger.log('%s：%s 人', send ? '送った人数' : '送る予定の人数', count);
}

function buildMail_(email, number, isAndroid, reused) {
  const numberLines = reused
    ? [
        'あなたのテスター番号は、12 月のテストと同じ「' + number + '」です。',
        'アプリを消していなければ、設定画面の番号はそのままで大丈夫です。',
      ]
    : [
        'あなたのテスター番号は「' + number + '」です。',
        'アプリの設定画面とアンケートに入れてもらう番号なので、控えておいてください。',
      ];
  const install = isAndroid
    ? [
        '・Android の方：Google（Firebase App Distribution）から、アプリの招待のメールが届きます。',
        '　入れるときに、スマホの設定を 1 つ変える必要があります（手順は ' + START_TEXT + ' のメールでお送りします）。',
      ]
    : [
        '・iPhone の方：App Store で「TestFlight」というアプリを入れておいてください。',
        '　Rism を入れるためのリンクは、' + START_TEXT + ' のメールでお送りします。',
      ];
  const body = [
    'Rism のテストに申し込んでくださって、ありがとうございます。',
    '',
  ].concat(numberLines, [
    '',
    '■ これからのこと',
    '・' + START_TEXT + ' に、アプリの入れ方と使い方のご案内をメールでお送りします。',
    '・テストは ' + START_TEXT + ' から ' + END_TEXT + ' までです。途中で、新しい機能を入れた版をお配りします。',
    '・アプリを使い始めるときに、同意書とプライバシーポリシーへの同意をお願いします（12 月のテストに参加した方も、内容が新しくなったので、もう一度お願いします）。',
    '',
    '■ アプリの入れ方の準備',
  ], install, [
    '',
    'このメールアドレスは、テストに関するお知らせのためだけに使い、' + DELETE_TEXT + 'までに消します。',
    'わからないことがあれば、このメールに返信してください。',
    '',
    SENDER_NAME,
    CONTACT,
  ]).join('\n');
  return {
    to: email,
    subject: '【Rism】テスター番号のお知らせ（1 月のテスト）',
    body: body,
    name: SENDER_NAME,
  };
}

// ===== 下回り =====

function findColumns_(sheet) {
  let header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const findPart = function (word) {
    for (let c = 0; c < header.length; c++) if (String(header[c]).indexOf(word) !== -1) return c;
    return -1;
  };
  const findExact = function (word) {
    for (let c = 0; c < header.length; c++) if (String(header[c]).trim() === word) return c;
    return -1;
  };
  [COL_NUMBER, COL_SENT, COL_NOTE].forEach(function (name) {
    if (findExact(name) === -1) {
      sheet.getRange(1, header.length + 1).setValue(name);
      header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    }
  });
  const cols = {
    email: findPart(COL_EMAIL),
    phone: findPart(COL_PHONE),
    androidEmail: findPart(COL_ANDROID_EMAIL),
    oldNumber: findPart(COL_OLD_NUMBER),
    number: findExact(COL_NUMBER),
    sent: findExact(COL_SENT),
    note: findExact(COL_NOTE),
  };
  if (cols.email === -1 || cols.phone === -1) {
    throw new Error('回答の表に「' + COL_EMAIL + '」か「' + COL_PHONE + '」を含む見出しが見つかりません。フォームの質問の文を確かめてください');
  }
  return cols;
}

function usedNumbers_(values, numberCol) {
  const used = {};
  for (let r = 1; r < values.length; r++) {
    const n = Number(values[r][numberCol]);
    if (n) used[n] = true;
  }
  return used;
}

function nextNumber_(values, numberCol) {
  let max = FIRST_NUMBER - 1;
  for (let r = 1; r < values.length; r++) {
    const n = Number(values[r][numberCol]);
    if (n > max) max = n;
  }
  return max + 1;
}
