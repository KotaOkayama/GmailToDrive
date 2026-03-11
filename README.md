# Gmail to Drive Saver

特定のラベルがついたGmailのメールをGoogle Driveに自動保存するGoogle Apps Scriptツールです。

## 概要

このスクリプトは、Gmail内の特定ラベルが付いたメールを定期的にGoogle Driveに保存します。メール本文はMarkdownまたはHTML形式で保存され、添付ファイルも自動的に保存されます。

### 主な機能

- 📧 **Gmail自動保存**: 特定ラベルのメールを自動的にGoogle Driveに保存
- 📝 **複数フォーマット対応**: MarkdownまたはHTML形式での保存が可能
- 📎 **添付ファイル保存**: メールの添付ファイルも自動的に保存
- 🔄 **重複防止**: 保存済みメールは再度保存されない仕組み
- ⏱️ **自動実行**: トリガー設定で定期的に自動実行可能
- 🎯 **処理制限対策**: 1回の実行で処理するメール数を制限し、タイムアウトを防止

## 機能詳細

### 保存されるもの

1. **メール本文**
   - Markdown（.md）またはHTML（.html）形式で保存
   - メールスレッド全体を1ファイルに保存
   - 日時、差出人、宛先、件名などのメタデータを含む

2. **添付ファイル**
   - 元のファイル名とフォーマットで保存
   - メール専用のサブフォルダに整理

3. **メタデータ**
   - Gmail Thread IDをファイルの説明欄に保存
   - ファイル名に日時を含む（yyyyMMdd_HHmmss形式）

### ラベル管理

- **保存対象ラベル**: このラベルが付いたメールを保存対象とする
- **保存済みラベル**: 保存完了後に自動的に付与され、重複保存を防ぐ

## 設定項目

スクリプト内の設定項目をカスタマイズできます：

```javascript
// 保存対象のGmailラベル名
const GMAIL_LABEL_NAME = '保存対象'; // ← 変更してください

// Google Driveに作成するフォルダ名
const DRIVE_FOLDER_NAME = 'Gmail保存フォルダ'; // ← 変更可能

// 1回の実行で処理するメール数
const MAX_EMAILS_PER_RUN = 50; // ← 調整可能

// 処理済みメールにつけるラベル名
const PROCESSED_LABEL_NAME = '保存済み'; // ← 変更可能

// 保存形式（'markdown' または 'html'）
const SAVE_FORMAT = 'markdown'; // ← 選択してください

// 添付ファイルを保存するかどうか
const SAVE_ATTACHMENTS = true; // ← true/false で選択
```

## セットアップ

詳細なセットアップ手順は [SETUP_GUIDE.md](SETUP_GUIDE.md) を参照してください。

### クイックスタート

1. [Google Apps Script](https://script.google.com) にアクセス
2. 新しいプロジェクトを作成
3. `Code.gs` の内容をコピー＆ペースト
4. 設定項目を編集（特に `GMAIL_LABEL_NAME`）
5. `saveGmailToDrive` 関数を実行して権限を承認
6. Gmailに保存対象ラベルを作成し、メールに適用
7. 再度実行して動作確認

## 使用方法

### 手動実行

1. Google Apps Scriptエディタで `saveGmailToDrive` 関数を選択
2. 実行ボタン（▶）をクリック
3. 初回実行時は権限の承認が必要

### 自動実行（推奨）

定期的に自動実行する場合：

1. `setupTrigger` 関数を1回実行
2. 1時間ごとに自動実行されるようになります
3. トリガーを削除したい場合は `deleteTrigger` 関数を実行

### トリガーの手動設定

より細かい設定をしたい場合：

1. スクリプトエディタで「トリガー」アイコン（時計マーク）をクリック
2. 「トリガーを追加」をクリック
3. 以下を設定：
   - 実行する関数: `saveGmailToDrive`
   - イベントのソース: 時間主導型
   - 時間ベースのトリガー: 好みの間隔（例: 1時間おき）
4. 保存

## ファイル構成

保存されるファイルの構成例：

```
Google Drive/
└── Gmail保存フォルダ/
    ├── 20260311_143025_重要な連絡.md
    ├── 20260311_143025_重要な連絡_添付ファイル/
    │   ├── document.pdf
    │   └── image.jpg
    ├── 20260311_150032_プロジェクト更新.md
    └── 20260311_152145_会議の議事録.html
```

## ログの確認方法

1. Google Apps Scriptエディタで「実行数」をクリック
2. 実行履歴とログを確認できます
3. エラーが発生した場合もここで確認可能

## トラブルシューティング

### メールが保存されない

- ラベル名が正しく設定されているか確認
- 対象メールに正しいラベルが付いているか確認
- すでに「保存済み」ラベルが付いていないか確認

### 権限エラー

- スクリプト実行時に権限の承認が必要です
- 「許可を確認」をクリックして、Gmailとドライブへのアクセスを許可

### タイムアウトエラー

- `MAX_EMAILS_PER_RUN` の値を小さくする（例: 20に変更）
- トリガーの実行間隔を短くする

### 添付ファイルが大きすぎる

- Google Apps Scriptには実行時間の制限があります
- 大きな添付ファイルがある場合は、`SAVE_ATTACHMENTS` を `false` に設定することを検討

## 制限事項

- Google Apps Scriptの実行時間制限: 最大6分（無料アカウント）または30分（Google Workspace）
- 1日の実行時間制限: 90分（無料アカウント）
- Gmail APIの呼び出し制限あり
- 添付ファイルのサイズ制限: Drive APIの制限に準拠

## セキュリティとプライバシー

- スクリプトはあなたのGoogleアカウント内でのみ動作します
- データは外部に送信されません
- スクリプトのコードは全て公開されており、確認可能です
- 権限は最小限（GmailとDriveのみ）に抑えられています

## カスタマイズ例

### 特定の差出人のメールのみ保存

スクリプト内の検索条件を変更：

```javascript
const threads = GmailApp.search(
  'label:' + GMAIL_LABEL_NAME + ' from:specific@example.com -label:' + PROCESSED_LABEL_NAME,
  0,
  MAX_EMAILS_PER_RUN
);
```

### 日付範囲を指定

```javascript
const threads = GmailApp.search(
  'label:' + GMAIL_LABEL_NAME + ' after:2026/01/01 before:2026/12/31 -label:' + PROCESSED_LABEL_NAME,
  0,
  MAX_EMAILS_PER_RUN
);
```

## 参考資料

- [Google Apps Script公式ドキュメント](https://developers.google.com/apps-script)
- [GmailApp Class Reference](https://developers.google.com/apps-script/reference/gmail/gmail-app)
- [DriveApp Class Reference](https://developers.google.com/apps-script/reference/drive/drive-app)

## ライセンス

このスクリプトは自由に使用、改変、再配布できます。

## サポート

問題が発生した場合は、実行ログを確認してください。ログにはエラーの詳細情報が記録されています。

## バージョン履歴

- v1.0 (2026-03-11): 初回リリース
  - Gmail to Drive保存機能
  - Markdown/HTML形式対応
  - 添付ファイル保存機能
  - 自動トリガー設定機能

## 今後の予定機能

- 複数ラベルの同時処理
- フォルダの階層化オプション
- 保存形式のテンプレート機能
- エクスポート統計レポート

---

**作成日**: 2026-03-11
