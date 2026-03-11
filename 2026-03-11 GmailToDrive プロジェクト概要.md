# Gmail to Drive Saver - プロジェクト概要

**作成日**: 2026-03-11  
**プロジェクト名**: GmailToDrive  
**言語**: Google Apps Script (JavaScript)

---

## 📋 プロジェクト概要

Gmail to Drive Saverは、特定のラベルがついたGmailのメールを自動的にGoogle Driveに保存するGoogle Apps Scriptツールです。Gmail APIを使用せず、GmailAppとDriveAppのみを使用したシンプルで効率的な実装となっています。

---

## 🎯 主な機能

### 1. 自動メール保存
- Gmailの特定ラベルが付いたメールを自動的にGoogle Driveに保存
- メールスレッド全体を1ファイルとして保存
- 重複保存を防ぐための「保存済み」ラベル機能

### 2. 複数フォーマット対応
- **Markdown形式** (.md): テキストベースで軽量、検索しやすい
- **HTML形式** (.html): 元のフォーマットを保持、ブラウザで表示可能

### 3. 添付ファイル管理
- メールの添付ファイルを元のファイル名とフォーマットで保存
- 専用のサブフォルダに整理して保存
- 設定で有効/無効を切り替え可能

### 4. メタデータ保存
- 日時、差出人、宛先、CC、件名などの情報を保持
- Gmail Thread IDをファイル説明欄に記録
- ファイル名に日時を含めて整理（yyyyMMdd_HHmmss形式）

### 5. 自動実行トリガー
- 時間ベースのトリガーで定期的に自動実行
- 1時間ごと、2時間ごとなど、カスタマイズ可能
- スクリプト関数で簡単にトリガー設定/削除が可能

### 6. 処理制限対策
- 1回の実行で処理するメール数を制限（デフォルト50件）
- Google Apps Scriptの実行時間制限（6分）への対応
- エラーハンドリングで安定した動作を実現

---

## 🗂️ ファイル構成

```
/Users/kokayama/Dev/GmailToDrive/
├── Code.gs                              # メインスクリプト
├── README.md                            # プロジェクト説明書
├── SETUP_GUIDE.md                       # 詳細セットアップガイド
└── 2026-03-11 GmailToDrive プロジェクト概要.md  # このファイル
```

---

## 🔧 技術仕様

### 使用API・サービス
- **GmailApp**: Gmailの検索、ラベル管理、メッセージ取得
- **DriveApp**: Google Driveのフォルダ・ファイル作成
- **Utilities**: 日時フォーマット、文字列処理
- **ScriptApp**: トリガー管理
- **Session**: タイムゾーン取得

### 主要な関数

| 関数名 | 説明 |
|--------|------|
| `saveGmailToDrive()` | メイン実行関数。メールをDriveに保存 |
| `saveThreadToDrive()` | 1つのスレッドを保存 |
| `generateThreadHTML()` | スレッドのHTML生成 |
| `generateThreadMarkdown()` | スレッドのMarkdown生成 |
| `saveAttachments()` | 添付ファイルの保存 |
| `setupTrigger()` | 自動実行トリガーの設定 |
| `deleteTrigger()` | トリガーの削除 |
| `getOrCreateLabel()` | ラベルの取得または作成 |
| `getOrCreateFolder()` | フォルダの取得または作成 |
| `sanitizeFileName()` | ファイル名の安全化 |

### 設定パラメータ

```javascript
// 保存対象のGmailラベル名
const GMAIL_LABEL_NAME = '保存対象';

// Google Driveに作成するフォルダ名
const DRIVE_FOLDER_NAME = 'Gmail保存フォルダ';

// 1回の実行で処理するメール数
const MAX_EMAILS_PER_RUN = 50;

// 処理済みメールにつけるラベル名
const PROCESSED_LABEL_NAME = '保存済み';

// 保存形式（'markdown' または 'html'）
const SAVE_FORMAT = 'markdown';

// 添付ファイルを保存するかどうか
const SAVE_ATTACHMENTS = true;
```

---

## 📊 保存形式の比較

### Markdown形式 (.md)

**メリット:**
- ✅ テキストベースで軽量
- ✅ 検索しやすい
- ✅ バージョン管理システムと相性が良い
- ✅ 様々なエディタで編集可能

**デメリット:**
- ❌ 複雑なフォーマットは再現できない
- ❌ 画像は埋め込めない（添付ファイルとして別保存）

**推奨用途:**
- テキスト中心のメール
- シンプルな業務連絡
- 長期的なアーカイブ

### HTML形式 (.html)

**メリット:**
- ✅ 元のフォーマットを保持
- ✅ ブラウザで見やすく表示
- ✅ スタイリングが適用される
- ✅ リッチなデザイン

**デメリット:**
- ❌ ファイルサイズがやや大きい
- ❌ テキスト検索がやや複雑

**推奨用途:**
- フォーマットが重要なメール
- プレゼンテーション資料
- デザイン付きのニュースレター

---

## 🚀 セットアップ手順（概要）

1. **Google Apps Scriptプロジェクト作成**
   - https://script.google.com にアクセス
   - 新しいプロジェクトを作成

2. **スクリプトのコピー**
   - `Code.gs` の内容をコピー＆ペースト

3. **設定のカスタマイズ**
   - `GMAIL_LABEL_NAME` を変更（必須）
   - その他の設定項目を必要に応じて変更

4. **権限の承認**
   - `saveGmailToDrive` 関数を初回実行
   - GmailとDriveへのアクセスを許可

5. **Gmailラベルの作成**
   - Gmailで指定したラベルを作成
   - 保存したいメールにラベルを付ける

6. **動作確認**
   - スクリプトを実行してテスト
   - Google Driveで保存されたファイルを確認

7. **自動実行の設定**
   - `setupTrigger` 関数を実行
   - または手動でトリガーを設定

詳細は **SETUP_GUIDE.md** を参照してください。

---

## 💡 使用例

### 例1: 重要メールのアーカイブ

```javascript
const GMAIL_LABEL_NAME = '重要';
const DRIVE_FOLDER_NAME = '重要メールアーカイブ';
const SAVE_FORMAT = 'markdown';
```

毎日の重要メールを自動的にアーカイブ。Markdown形式でテキスト検索しやすく保存。

### 例2: プロジェクト関連メールの保存

```javascript
const GMAIL_LABEL_NAME = 'プロジェクトX';
const DRIVE_FOLDER_NAME = 'プロジェクトX_メール履歴';
const SAVE_FORMAT = 'html';
const SAVE_ATTACHMENTS = true;
```

プロジェクト関連のメールを添付ファイル込みでHTML形式で保存。

### 例3: ニュースレターのアーカイブ

```javascript
const GMAIL_LABEL_NAME = 'ニュースレター';
const DRIVE_FOLDER_NAME = 'ニュースレター保存';
const SAVE_FORMAT = 'html';
const SAVE_ATTACHMENTS = false;
```

ニュースレターをHTML形式で保存。添付ファイルは不要なので除外。

---

## 📈 動作フロー

```
1. トリガー起動（または手動実行）
   ↓
2. 対象ラベルのメールを検索
   （保存済みラベルが付いていないもの）
   ↓
3. 各メールスレッドを処理
   ├─ メール本文を取得
   ├─ Markdown/HTML形式に変換
   ├─ Google Driveに保存
   └─ 添付ファイルを保存（設定による）
   ↓
4. 「保存済み」ラベルを付与
   ↓
5. 処理完了（ログ出力）
```

---

## ⚠️ 制限事項

### Google Apps Scriptの制限
- **実行時間**: 最大6分（無料）/ 30分（Workspace）
- **1日の実行時間**: 90分（無料）/ より長い（Workspace）
- **トリガー実行回数**: 1日20回（無料）/ 無制限（Workspace）

### Gmail APIの制限
- **メール取得**: 大量のメール処理には時間がかかる
- **添付ファイル**: サイズが大きいとタイムアウトの可能性

### 対策
- `MAX_EMAILS_PER_RUN` で1回の処理量を調整
- トリガーの頻度を適切に設定
- 必要に応じて `SAVE_ATTACHMENTS` を `false` に

---

## 🔒 セキュリティ

### 権限
- **Gmail**: メールの読み取りと管理（ラベル追加）
- **Google Drive**: ファイルとフォルダの作成

### データの扱い
- ✅ データは自分のGoogleアカウント内のみで処理
- ✅ 外部サービスにデータは送信されない
- ✅ スクリプトコードは全て公開されており確認可能
- ✅ 必要最小限の権限のみ要求

### 推奨事項
- 🔐 重要なメールを扱う場合は、Google Workspaceアカウントを推奨
- 🔐 定期的にGoogle Driveのバックアップを取る
- 🔐 スクリプトのコードを理解してから使用する

---

## 📝 カスタマイズ例

### 特定の差出人のみ保存

```javascript
// saveGmailToDrive関数内の検索条件を変更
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

### 件名フィルタ

```javascript
const threads = GmailApp.search(
  'label:' + GMAIL_LABEL_NAME + ' subject:"重要" -label:' + PROCESSED_LABEL_NAME,
  0,
  MAX_EMAILS_PER_RUN
);
```

---

## 🐛 トラブルシューティング

### よくある問題

| 問題 | 原因 | 解決策 |
|------|------|--------|
| メールが保存されない | ラベル名が間違っている | 設定とGmailのラベル名を確認 |
| 権限エラー | 権限が承認されていない | 初回実行時に権限を承認 |
| タイムアウト | 処理量が多すぎる | `MAX_EMAILS_PER_RUN` を減らす |
| 文字化け | エンコーディング問題 | HTML形式に変更してみる |
| フォルダが作成されない | Drive権限不足 | 権限を再度承認 |

詳細は **SETUP_GUIDE.md** のトラブルシューティングセクションを参照。

---

## 📚 参考資料

### 公式ドキュメント
- [Google Apps Script 公式ドキュメント](https://developers.google.com/apps-script)
- [GmailApp Class Reference](https://developers.google.com/apps-script/reference/gmail/gmail-app)
- [DriveApp Class Reference](https://developers.google.com/apps-script/reference/drive/drive-app)
- [Triggers Guide](https://developers.google.com/apps-script/guides/triggers)

### Gmail検索演算子
- [Gmail検索の方法](https://support.google.com/mail/answer/7190)
- [高度な検索オプション](https://support.google.com/mail/answer/7190)

---

## 🔮 今後の予定機能

- [ ] 複数ラベルの同時処理
- [ ] フォルダの階層化オプション
- [ ] 保存形式のカスタムテンプレート
- [ ] エクスポート統計レポート
- [ ] メール検索機能の強化
- [ ] 定期バックアップ機能
- [ ] Web UIの追加

---

## 📄 ライセンス

このスクリプトは自由に使用、改変、再配布できます。

---

## 📞 サポート

問題が発生した場合：

1. **実行ログを確認**
   - Google Apps Scriptエディタの「実行数」をクリック
   - エラーメッセージを確認

2. **ドキュメントを参照**
   - README.md: プロジェクト概要と基本情報
   - SETUP_GUIDE.md: 詳細なセットアップ手順とトラブルシューティング

3. **設定を見直す**
   - ラベル名が正しいか
   - 権限が承認されているか
   - Google Driveの容量は十分か

---

## 📊 プロジェクト統計

| 項目 | 値 |
|------|-----|
| 総コード行数 | 約600行 |
| 関数数 | 18個 |
| 設定項目数 | 6個 |
| ドキュメント | 3ファイル |
| 対応フォーマット | 2種類（Markdown、HTML） |

---

## 🎓 学習ポイント

このプロジェクトから学べること：

1. **Google Apps Script基礎**
   - GmailAppとDriveAppの使用方法
   - トリガーの設定と管理
   - ログ出力とエラーハンドリング

2. **メール処理**
   - Gmail検索クエリの活用
   - ラベル管理
   - メッセージとスレッドの違い

3. **ファイル操作**
   - テキストファイルの生成
   - HTMLファイルの生成
   - フォルダとファイルの管理

4. **実装パターン**
   - 設定の分離
   - 重複処理の防止
   - 処理量の制限

---

**最終更新**: 2026-03-11

このプロジェクトは、Gmailのメールを効率的にGoogle Driveにアーカイブするための実用的なツールです。カスタマイズして、ご自身のニーズに合わせてご利用ください。
