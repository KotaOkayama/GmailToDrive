# GitHub へのプッシュ手順

このドキュメントでは、GmailToDriveプロジェクトをGitHubのCS-Japan-SE組織にプライベートリポジトリとして公開する手順を説明します。

## 前提条件

- GitHubアカウントを持っている
- CS-Japan-SE組織のメンバーである
- リポジトリ作成権限がある

## 手順

### ステップ1: GitHubでリポジトリを作成

1. **GitHubにアクセス**
   - ブラウザで https://github.com/orgs/CS-Japan-SE を開く

2. **新しいリポジトリを作成**
   - 「New repository」ボタンをクリック
   - または https://github.com/organizations/CS-Japan-SE/repositories/new に直接アクセス

3. **リポジトリ設定**
   - **Repository name**: `GmailToDrive`
   - **Description**: `特定のラベルがついたGmailのメールをGoogle Driveに自動保存するGoogle Apps Scriptツール`
   - **Visibility**: 🔒 **Private** を選択（重要！）
   - **Initialize this repository**: チェックを入れない（既にコードがあるため）
   - 「Create repository」をクリック

### ステップ2: リモートリポジトリの追加とプッシュ

GitHubでリポジトリが作成されたら、以下のコマンドを実行します：

```bash
# プロジェクトディレクトリに移動
cd /Users/kokayama/Dev/GmailToDrive

# リモートリポジトリを追加
git remote add origin https://github.com/CS-Japan-SE/GmailToDrive.git

# ブランチ名をmainに変更（必要な場合）
git branch -M main

# GitHubにプッシュ
git push -u origin main
```

### ステップ3: 認証

プッシュ時に認証が求められた場合：

#### Personal Access Token (PAT) を使用する場合

1. **PATの作成**
   - https://github.com/settings/tokens にアクセス
   - 「Generate new token」→「Generate new token (classic)」を選択
   - **Note**: `GmailToDrive Upload` など分かりやすい名前を付ける
   - **Expiration**: 適切な期間を選択
   - **Select scopes**:
     - `repo` (全てのチェックボックス) にチェック
   - 「Generate token」をクリック
   - **表示されたトークンをコピー**（再表示できないので注意）

2. **認証**
   - ユーザー名: あなたのGitHubユーザー名
   - パスワード: コピーしたPAT（Personal Access Token）

#### SSH を使用する場合

```bash
# HTTPSの代わりにSSHを使用
git remote set-url origin git@github.com:CS-Japan-SE/GmailToDrive.git
git push -u origin main
```

SSH鍵が設定されていない場合は、[GitHub SSH設定ガイド](https://docs.github.com/ja/authentication/connecting-to-github-with-ssh)を参照してください。

### ステップ4: プッシュの確認

1. ブラウザで https://github.com/CS-Japan-SE/GmailToDrive を開く
2. 以下のファイルが表示されることを確認：
   - ✅ Code.gs
   - ✅ README.md
   - ✅ SETUP_GUIDE.md
   - ✅ 2026-03-11 GmailToDrive プロジェクト概要.md
   - ✅ .gitignore
   - ✅ GITHUB_SETUP.md（このファイル）

3. リポジトリが🔒Privateになっていることを確認

## トラブルシューティング

### エラー: remote origin already exists

既にoriginが設定されている場合：

```bash
# 既存のoriginを削除
git remote remove origin

# 新しいoriginを追加
git remote add origin https://github.com/CS-Japan-SE/GmailToDrive.git
```

### エラー: Permission denied

- CS-Japan-SE組織のメンバーであることを確認
- リポジトリ作成権限があることを確認
- Personal Access Tokenに適切なスコープが設定されていることを確認

### エラー: Authentication failed

- Personal Access Tokenが正しいか確認
- トークンの有効期限が切れていないか確認
- トークンに `repo` スコープが含まれているか確認

## リポジトリの設定（オプション）

### About セクションの設定

1. リポジトリページの右上「⚙️ Settings」または「About」の「⚙️」をクリック
2. 以下を設定：
   - **Description**: `特定のラベルがついたGmailのメールをGoogle Driveに自動保存するGoogle Apps Scriptツール`
   - **Topics**: `google-apps-script`, `gmail`, `google-drive`, `automation`, `backup`

### README の表示確認

リポジトリのトップページでREADME.mdが正しく表示されることを確認

## 今後の更新方法

プロジェクトに変更を加えた場合：

```bash
cd /Users/kokayama/Dev/GmailToDrive

# 変更をステージング
git add .

# コミット
git commit -m "更新内容の説明"

# GitHubにプッシュ
git push origin main
```

## リポジトリURL

プッシュ後、以下のURLでアクセスできます：

🔗 https://github.com/CS-Japan-SE/GmailToDrive

---

**作成日**: 2026-03-11

