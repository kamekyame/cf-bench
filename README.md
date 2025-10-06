# Cloudfront ベンチマーク用スクリプト

Cloudfront の キャッシュ設定や Lambda@Edge
の有無によってコンテンツ取得時間がどのくらい変わるかベンチマークを取る時に使った
Deno　スクリプト群です。

## ディレクトリ構成

```
app.ts              # CDKによるインフラ定義（CloudFront, Lambda@Edge, S3など）
cdk.json            # CDK設定ファイル
lambdaedge/         # Lambda@Edge用関数群
  ├─ viewer-request/
  ├─ origin-request/
  ├─ origin-response/
  └─ viewer-response/
website/            # S3にデプロイする静的サイト（ベンチマーク対象JS含む）

bench.ts            # Denoベンチマークスクリプト
bench.ipynb         # ベンチマーク結果の可視化（Jupyter Notebook）
bench.json          # ベンチマーク結果（JSON形式）
images/             # ベンチマーク結果画像（WebP形式など）
```

## ベンチマーク環境構築

cdk の実行には Deno が必要です。

```bash
$ cdk deploy --all
```

※ Lambda@Edge はバージニア北部にデプロイする必要があるため、ap-northeast-1 と
us-east-1 の両方のリージョンで cdk が使える必要があります

※ スタックが2つできる関係で `--all` の指定が必要です

## ベンチマーク

### CLOUDFRONT_URL の設定

`.env` に Cloudfront の URL を記載

```:.env
CLOUDFRONT_URL=https://<xxxxxxxxxx>.cloudfront.net
```

### ベンチマークを実行

ベンチマークの実行・グラフ化 は Jupyter
Notebook（Denoカーネル）で行うことができます。

※ 事前に `deno jupyter --unstable --install` でカーネルのインストールが必要です

VSCode などで `bench.ipynb`
を開き、全て実行するとベンチマークの実行・グラフの生成を行ってくれます。

ベンチマークの結果は `bench.json`
に保存され、2回目以降の実行ではこのファイルの結果を使ってグラフを作成します。

再度ベンチマークを取る際には `bench.json`
を削除してから該当のブロックを実行してください。
