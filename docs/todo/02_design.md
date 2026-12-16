# TODOアプリ V1 設計書

## 1. システム構成

- フロントエンド: EJS、CSS、JavaScript
- バックエンド: Express、TypeScript
- データベース: Neon PostgreSQL
- 公開環境: Vercel
- バージョン管理: GitHub

ブラウザからFetch APIでREST APIを呼び出し、
Expressを経由してPostgreSQLを操作する。

## 2. ファイル構成

- index.ts: Expressの起動とルーティング設定
- db.ts: データベース接続
- src/apps/todo/routes.ts: TODOのルーティングと入力検証
- src/apps/todo/repository.ts: SQLによるDB操作
- views/todo/index.ejs: TODO画面
- public/todo/style.css: 画面デザイン
- public/todo/app.js: 画面操作とAPI通信
- sql/todo/001_create_todo_tasks.sql: テーブル定義

## 3. 画面設計

画面URL: /todo

### 表示項目
- アプリタイトル
- TODO入力欄
- 登録ボタン
- TODO一覧
- 完了状態のチェックボックス
- 削除ボタン
- エラーメッセージ

### 画面動作
- 初期表示時にTODO一覧を取得する。
- 登録後に一覧を再取得する。
- チェックボックスで完了状態を更新する。
- 削除後に一覧を再取得する。
- 0件の場合は「TODOがありません」と表示する。
- 通信失敗時はエラーメッセージを表示する。

## 4. データベース設計

テーブル名: todo_tasks

| カラム名 | 型 | 制約 |
|---|---|---|
| id | INTEGER | PRIMARY KEY、IDENTITY |
| title | VARCHAR(100) | NOT NULL |
| is_completed | BOOLEAN | NOT NULL、DEFAULT FALSE |
| created_at | TIMESTAMPTZ | NOT NULL、DEFAULT NOW() |
| updated_at | TIMESTAMPTZ | NOT NULL、DEFAULT NOW() |

タイトルは空文字を禁止する。
完了状態の更新時にupdated_atを更新する。
一覧はidの降順で取得する。

## 5. REST API設計

ベースURL: /api/v1/todos

| メソッド | URL | 処理 | 成功時 |
|---|---|---|---|
| GET | /api/v1/todos | 一覧取得 | 200 |
| POST | /api/v1/todos | 新規登録 | 201 |
| PATCH | /api/v1/todos/:id | 完了状態更新 | 200 |
| DELETE | /api/v1/todos/:id | 削除 | 204 |

### GET
入力なし。
登録済みTODOを取得する。
0件の場合はdataに空配列を返す。

### POST
入力: title
前後の空白を除去して登録する。
初期状態は未完了とする。

### PATCH
入力: id、isCompleted
指定されたTODOの完了状態を更新する。

### DELETE
入力: id
指定されたTODOを削除する。
成功時はレスポンス本文を返さない。

JSONレスポンスの詳細は授業の共通仕様に従う。

## 6. バリデーション設計

- title: 文字列、1文字以上100文字以下
- id: 1以上の整数
- isCompleted: boolean型
- 不正なリクエスト形式: HTTP 400
- 入力制約違反: HTTP 422
- 対象が存在しない場合: HTTP 404
- 内部エラー: HTTP 500
- DB接続障害: HTTP 503

## 7. セキュリティ設計

- SQLはパラメーター化する。
- DATABASE_URLは環境変数から取得する。
- .envはGit管理の対象外とする。
- 内部エラーの詳細は利用者に公開しない。
- TODOのタイトルはtextContentなどで安全に表示する。
- 個人情報や機密情報は登録しない。

## 8. 既存機能への影響

既存の以下のルートは維持する。

- GET /
- GET /api/db-check

## 9. デプロイ設計

1. feature/todo-v1で開発する。
2. ローカル環境で動作確認する。
3. GitHubへコミット・プッシュする。
4. Vercel Previewで動作確認する。
5. Pull Requestを作成する。
6. mainへマージする。
7. Productionで動作確認する。

PreviewとProductionは同じNeon DBを使用するため、
テストデータの操作には注意する。
