# 更新指南

## Fork 用户

```bash
git remote add upstream https://github.com/QYue64/WhalePicbed.git
git fetch upstream
git merge upstream/main
npm install
npm run check
npm test
npm run deploy
```

## 直接克隆用户

```bash
git pull
npm install
npm run check
npm test
npm run deploy
```

## 数据库迁移

项目运行时会自动补齐 D1 表结构。若版本说明要求手动迁移，再执行：

```bash
npm run db:migrate:remote
```

更新前建议先在 Cloudflare Dashboard 中确认 R2、D1、KV 资源没有被替换。

