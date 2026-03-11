/**
 * Gmail to Drive Saver
 * 
 * 特定のラベルがついたGmailのメールをGoogle Driveに保存します。
 * Gmail APIは使用せず、GmailServiceとDriveAppを使用します。
 */

// ========================================
// 設定項目
// ========================================

// 保存対象のGmailラベル名
const GMAIL_LABEL_NAME = '保存対象'; // ここを実際のラベル名に変更してください

// Google Driveに作成するフォルダ名
const DRIVE_FOLDER_NAME = 'Gmail保存フォルダ';

// 1回の実行で処理するメール数（処理時間制限対策）
const MAX_EMAILS_PER_RUN = 50;

// 処理済みメールにつけるラベル名（重複保存を防ぐため）
const PROCESSED_LABEL_NAME = '保存済み';

// 保存形式の設定
// 'markdown' または 'html' を指定
const SAVE_FORMAT = 'markdown'; // 'markdown' or 'html'

// 添付ファイルを保存するかどうか
const SAVE_ATTACHMENTS = true; // true: 保存する, false: 保存しない

// ========================================
// メイン関数
// ========================================

/**
 * メイン実行関数
 * 特定ラベルのメールをGoogle Driveに保存します
 */
function saveGmailToDrive() {
  try {
    Logger.log('=== Gmail to Drive 保存処理開始 ===');
    
    // ラベルの取得または作成
    const sourceLabel = getOrCreateLabel(GMAIL_LABEL_NAME);
    const processedLabel = getOrCreateLabel(PROCESSED_LABEL_NAME);
    
    if (!sourceLabel) {
      Logger.log('エラー: ラベル "' + GMAIL_LABEL_NAME + '" が見つかりません');
      return;
    }
    
    // Google Driveのフォルダを取得または作成
    const folder = getOrCreateFolder(DRIVE_FOLDER_NAME);
    
    // 対象メールを取得（保存済みラベルがついていないもの）
    const threads = GmailApp.search(
      'label:' + GMAIL_LABEL_NAME + ' -label:' + PROCESSED_LABEL_NAME,
      0,
      MAX_EMAILS_PER_RUN
    );
    
    Logger.log('処理対象スレッド数: ' + threads.length);
    
    if (threads.length === 0) {
      Logger.log('保存対象のメールがありません');
      return;
    }
    
    // 各スレッドを処理
    let savedCount = 0;
    for (let i = 0; i < threads.length; i++) {
      try {
        const thread = threads[i];
        saveThreadToDrive(thread, folder);
        
        // 処理済みラベルを追加
        thread.addLabel(processedLabel);
        savedCount++;
        
        Logger.log('保存完了 (' + (i + 1) + '/' + threads.length + '): ' + thread.getFirstMessageSubject());
      } catch (e) {
        Logger.log('スレッド保存エラー: ' + e.toString());
      }
    }
    
    Logger.log('=== 処理完了: ' + savedCount + '件のスレッドを保存しました ===');
    
  } catch (error) {
    Logger.log('エラーが発生しました: ' + error.toString());
    throw error;
  }
}

// ========================================
// スレッド保存関数
// ========================================

/**
 * 1つのスレッドをGoogle Driveに保存
 */
function saveThreadToDrive(thread, folder) {
  const messages = thread.getMessages();
  const subject = thread.getFirstMessageSubject();
  const threadId = thread.getId();
  
  // ファイル名を作成（日時とサブジェクト）
  const date = messages[0].getDate();
  const dateStr = Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
  const safeSubject = sanitizeFileName(subject);
  
  // 保存形式に応じてファイル名と拡張子を決定
  let fileName, content, mimeType;
  
  if (SAVE_FORMAT === 'html') {
    fileName = dateStr + '_' + safeSubject + '.html';
    content = generateThreadHTML(thread, messages);
    mimeType = MimeType.HTML;
  } else {
    // デフォルトはmarkdown
    fileName = dateStr + '_' + safeSubject + '.md';
    content = generateThreadMarkdown(thread, messages);
    mimeType = MimeType.PLAIN_TEXT;
  }
  
  // Google Driveに保存
  const file = folder.createFile(fileName, content, mimeType);
  
  // メタデータを設定
  file.setDescription('Gmail Thread ID: ' + threadId);
  
  Logger.log('ファイル作成: ' + fileName + ' (形式: ' + SAVE_FORMAT + ')');
  
  // 添付ファイルを保存（設定で有効な場合のみ）
  if (SAVE_ATTACHMENTS) {
    saveAttachments(messages, folder, safeSubject, dateStr);
  } else {
    Logger.log('添付ファイルの保存はスキップされました（SAVE_ATTACHMENTS = false）');
  }
}

// ========================================
// HTML生成関数
// ========================================

/**
 * スレッド全体のHTMLを生成
 */
function generateThreadHTML(thread, messages) {
  let html = '';
  
  // HTMLヘッダー
  html += '<!DOCTYPE html>\n';
  html += '<html lang="ja">\n';
  html += '<head>\n';
  html += '  <meta charset="UTF-8">\n';
  html += '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n';
  html += '  <title>' + escapeHTML(thread.getFirstMessageSubject()) + '</title>\n';
  html += '  <style>\n';
  html += '    body { font-family: Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 20px; background-color: #f5f5f5; }\n';
  html += '    .header { background-color: #4285f4; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }\n';
  html += '    .header h1 { margin: 0 0 10px 0; font-size: 24px; }\n';
  html += '    .header-info { font-size: 14px; opacity: 0.9; }\n';
  html += '    .message { background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }\n';
  html += '    .message-header { border-bottom: 2px solid #e0e0e0; padding-bottom: 15px; margin-bottom: 15px; }\n';
  html += '    .message-title { font-size: 18px; font-weight: bold; color: #333; margin-bottom: 10px; }\n';
  html += '    .message-meta { font-size: 13px; color: #666; line-height: 1.6; }\n';
  html += '    .message-meta strong { color: #333; }\n';
  html += '    .message-body { line-height: 1.8; color: #333; white-space: pre-wrap; word-wrap: break-word; }\n';
  html += '    .attachments { margin-top: 15px; padding: 10px; background-color: #f9f9f9; border-radius: 4px; }\n';
  html += '    .attachments strong { color: #666; }\n';
  html += '    .quote { border-left: 3px solid #ccc; padding-left: 10px; margin: 10px 0; color: #666; }\n';
  html += '  </style>\n';
  html += '</head>\n';
  html += '<body>\n';
  
  // スレッドヘッダー
  html += '  <div class="header">\n';
  html += '    <h1>' + escapeHTML(thread.getFirstMessageSubject()) + '</h1>\n';
  html += '    <div class="header-info">\n';
  html += '      メール数: ' + messages.length + ' | ';
  html += '      保存日時: ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy/MM/dd HH:mm:ss') + ' | ';
  html += '      Thread ID: ' + thread.getId() + '\n';
  html += '    </div>\n';
  html += '  </div>\n';
  
  // 各メッセージを追加
  for (let i = 0; i < messages.length; i++) {
    html += generateMessageHTML(messages[i], i + 1);
  }
  
  html += '</body>\n';
  html += '</html>\n';
  
  return html;
}

/**
 * 1つのメッセージのHTMLを生成
 */
function generateMessageHTML(message, index) {
  const date = message.getDate();
  const from = message.getFrom();
  const to = message.getTo();
  const cc = message.getCc();
  const subject = message.getSubject();
  const plainBody = message.getPlainBody();
  
  let html = '';
  
  html += '  <div class="message">\n';
  html += '    <div class="message-header">\n';
  html += '      <div class="message-title">メッセージ #' + index + '</div>\n';
  html += '      <div class="message-meta">\n';
  html += '        <strong>日時:</strong> ' + Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy/MM/dd HH:mm:ss') + '<br>\n';
  html += '        <strong>差出人:</strong> ' + escapeHTML(from) + '<br>\n';
  html += '        <strong>宛先:</strong> ' + escapeHTML(to) + '<br>\n';
  
  if (cc) {
    html += '        <strong>CC:</strong> ' + escapeHTML(cc) + '<br>\n';
  }
  
  html += '        <strong>件名:</strong> ' + escapeHTML(subject) + '<br>\n';
  
  // 添付ファイル情報
  const attachments = message.getAttachments();
  if (attachments.length > 0) {
    html += '      </div>\n';
    html += '      <div class="attachments">\n';
    html += '        <strong>📎 添付ファイル:</strong> ';
    const attachmentNames = [];
    for (let i = 0; i < attachments.length; i++) {
      attachmentNames.push(escapeHTML(attachments[i].getName()));
    }
    html += attachmentNames.join(', ') + '\n';
    html += '      </div>\n';
    html += '      <div class="message-meta">\n';
  }
  
  html += '      </div>\n';
  html += '    </div>\n';
  html += '    <div class="message-body">' + escapeHTML(plainBody) + '</div>\n';
  html += '  </div>\n';
  
  return html;
}

/**
 * HTMLエスケープ
 */
function escapeHTML(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ========================================
// Markdown生成関数
// ========================================

/**
 * スレッド全体のMarkdownを生成
 */
function generateThreadMarkdown(thread, messages) {
  let md = '';
  
  // スレッドヘッダー
  md += '# ' + thread.getFirstMessageSubject() + '\n\n';
  md += '---\n\n';
  md += '**メール数:** ' + messages.length + '\n\n';
  md += '**保存日時:** ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy/MM/dd HH:mm:ss') + '\n\n';
  md += '**Thread ID:** ' + thread.getId() + '\n\n';
  md += '---\n\n';
  
  // 各メッセージを追加
  for (let i = 0; i < messages.length; i++) {
    md += generateMessageMarkdown(messages[i], i + 1);
    if (i < messages.length - 1) {
      md += '\n---\n\n';
    }
  }
  
  return md;
}

/**
 * 1つのメッセージのMarkdownを生成
 */
function generateMessageMarkdown(message, index) {
  const date = message.getDate();
  const from = message.getFrom();
  const to = message.getTo();
  const cc = message.getCc();
  const subject = message.getSubject();
  const plainBody = message.getPlainBody();
  
  let md = '';
  
  // メッセージヘッダー
  md += '## メッセージ #' + index + '\n\n';
  md += '**日時:** ' + Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy/MM/dd HH:mm:ss') + '\n\n';
  md += '**差出人:** ' + from + '\n\n';
  md += '**宛先:** ' + to + '\n\n';
  
  if (cc) {
    md += '**CC:** ' + cc + '\n\n';
  }
  
  md += '**件名:** ' + subject + '\n\n';
  
  // 添付ファイル情報
  const attachments = message.getAttachments();
  if (attachments.length > 0) {
    md += '**添付ファイル:** ';
    const attachmentNames = [];
    for (let i = 0; i < attachments.length; i++) {
      attachmentNames.push(attachments[i].getName());
    }
    md += attachmentNames.join(', ') + '\n\n';
  }
  
  md += '### 本文\n\n';
  
  // メール本文（プレーンテキスト版を使用）
  // 引用部分を整形
  const formattedBody = formatEmailBody(plainBody);
  md += formattedBody + '\n\n';
  
  return md;
}

/**
 * メール本文を整形
 */
function formatEmailBody(body) {
  if (!body) return '';
  
  // メール本文の各行を処理
  const lines = body.split('\n');
  let formatted = '';
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    // 引用行（>で始まる行）を検出して整形
    if (line.trim().startsWith('>')) {
      formatted += line + '\n';
    } else if (line.trim() === '') {
      formatted += '\n';
    } else {
      formatted += line + '\n';
    }
  }
  
  return formatted.trim();
}

// ========================================
// 添付ファイル保存関数
// ========================================

/**
 * メッセージの添付ファイルを保存
 */
function saveAttachments(messages, parentFolder, threadSubject, dateStr) {
  let hasAttachments = false;
  let attachmentFolder = null;
  
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const attachments = message.getAttachments();
    
    if (attachments.length > 0) {
      // 添付ファイル用のサブフォルダを作成（初回のみ）
      if (!hasAttachments) {
        const folderName = dateStr + '_' + threadSubject + '_添付ファイル';
        attachmentFolder = parentFolder.createFolder(folderName);
        hasAttachments = true;
      }
      
      // 各添付ファイルを保存
      for (let j = 0; j < attachments.length; j++) {
        const attachment = attachments[j];
        const fileName = sanitizeFileName(attachment.getName());
        
        try {
          attachmentFolder.createFile(attachment);
          Logger.log('添付ファイル保存: ' + fileName);
        } catch (e) {
          Logger.log('添付ファイル保存エラー: ' + fileName + ' - ' + e.toString());
        }
      }
    }
  }
}

// ========================================
// ユーティリティ関数
// ========================================

/**
 * ラベルを取得または作成
 */
function getOrCreateLabel(labelName) {
  let label = GmailApp.getUserLabelByName(labelName);
  if (!label) {
    label = GmailApp.createLabel(labelName);
    Logger.log('ラベル作成: ' + labelName);
  }
  return label;
}

/**
 * フォルダを取得または作成
 */
function getOrCreateFolder(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  
  if (folders.hasNext()) {
    const folder = folders.next();
    Logger.log('既存フォルダを使用: ' + folderName);
    return folder;
  } else {
    const folder = DriveApp.createFolder(folderName);
    Logger.log('フォルダ作成: ' + folderName);
    return folder;
  }
}

/**
 * ファイル名に使えない文字を除去
 */
function sanitizeFileName(fileName) {
  // ファイル名に使えない文字を置換
  let safe = fileName.replace(/[<>:"/\\|?*]/g, '_');
  
  // 長すぎる場合は切り詰め（拡張子を考慮して100文字まで）
  if (safe.length > 100) {
    safe = safe.substring(0, 100);
  }
  
  return safe;
}

/**
 * Markdownエスケープ（必要に応じて特殊文字をエスケープ）
 */
function escapeMarkdown(text) {
  if (!text) return '';
  // Markdown内で問題になる可能性のある文字をエスケープ
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]');
}

// ========================================
// トリガー設定関数（オプション）
// ========================================

/**
 * 定期実行トリガーを設定（1時間ごと）
 * 手動で1回実行してトリガーを設定します
 */
function setupTrigger() {
  // 既存のトリガーを削除
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'saveGmailToDrive') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  
  // 新しいトリガーを作成（1時間ごと）
  ScriptApp.newTrigger('saveGmailToDrive')
    .timeBased()
    .everyHours(1)
    .create();
  
  Logger.log('トリガー設定完了: 1時間ごとに実行されます');
}

/**
 * トリガーを削除
 */
function deleteTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'saveGmailToDrive') {
      ScriptApp.deleteTrigger(triggers[i]);
      Logger.log('トリガーを削除しました');
    }
  }
}
