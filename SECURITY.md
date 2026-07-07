# Security Policy

## 敏感信息

不要把以下内容提交到仓库：

- Cloudflare API Token
- `.dev.vars`
- `SESSION_SECRET`
- `OIDC_CLIENT_SECRET`
- 生产环境专用的 `wrangler.production.toml`

如果这些内容曾经泄露，请立即在对应平台旋转或删除。

## 上报安全问题

请通过 GitHub Issues 说明复现方式和影响范围。不要在公开 Issue 中粘贴真实密钥、Cookie 或访问令牌。
