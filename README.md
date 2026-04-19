# OAuth 登录服务

通过本服务可以为网站快速添加 [GitHub][GitHub]、[Twitter][Twitter]、[Google][Google]、[微博][Weibo]、[QQ][QQ]、[OIDC][OIDC] 和 [华为][Huawei] 登录功能。

## 快速部署

使用 Vercel 一键部署：

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/import/project?template=https://github.com/walinejs/auth)

## 环境变量配置

部署前需要在环境变量中配置各平台的应用凭证。

### 服务地址配置

| 变量名 | 说明 |
|--------|------|
| `SERVER_URL` | 服务部署的完整 URL（如 `https://auth.example.com`） |

## 本地开发

复制 `.env.example` 为 `.env`，填入各平台的应用凭证后运行：

```bash
set -a && source .env && set +a
node start.js
```

服务默认运行在 `http://localhost:3000`，可通过环境变量 `PORT` 修改。

---

## 平台配置指南

### GitHub

**应用创建地址**: [GitHub Developer Settings](https://github.com/settings/developers)

**环境变量**:
- `GITHUB_ID` - Client ID
- `GITHUB_SECRET` - Client Secret

**回调地址设置**:
```
https://你的服务域名/github
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/github?redirect=&state=">Login with GitHub</a>`
- 获取用户信息: `GET <serverUrl>/github?code=`

---

### 微博

**应用创建地址**: [微博开放平台](https://open.weibo.com/connect)

**环境变量**:
- `WEIBO_ID` - App Key
- `WEIBO_SECRET` - App Secret

**回调地址设置**:
```
https://你的服务域名/weibo
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/weibo?redirect=&state=">Login with Weibo</a>`
- 获取用户信息: `GET <serverUrl>/weibo?code=`

---

### QQ

**应用创建地址**: [QQ 开放平台](https://connect.qq.com/)

**环境变量**:
- `QQ_ID` - App ID
- `QQ_SECRET` - App Secret

**回调地址设置**:
```
https://你的服务域名/qq
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/qq?redirect=&state=">Login with QQ</a>`
- 获取用户信息: `GET <serverUrl>/qq?code=`

---

### 华为

**应用创建地址**: [华为开发者联盟](https://developer.huawei.com/consumer/cn/service/josp/agc/index.html)

**环境变量**:
- `HUAWEI_ID` - Client ID
- `HUAWEI_SECRET` - Client Secret

**回调地址设置**:
```
https://你的服务域名/huawei
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/huawei?redirect=&state=">Login with Huawei</a>`
- 获取用户信息: `GET <serverUrl>/huawei?code=`

---

### Twitter / X

**应用创建地址**: [Twitter Developer Portal](https://developer.x.com/)

**环境变量**:
- `TWITTER_ID` - Client ID
- `TWITTER_SECRET` - Client Secret

**回调地址设置**:
```
https://你的服务域名/twitter
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/twitter?redirect=&state=">Login with Twitter</a>`
- 获取用户信息: `GET <serverUrl>/twitter?code=`

---

### Google

**应用创建地址**: [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

**环境变量**:
- `GOOGLE_ID` - Client ID
- `GOOGLE_SECRET` - Client Secret

**回调地址设置**:
```
https://你的服务域名/google
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/google?redirect=&state=">Login with Google</a>`
- 获取用户信息: `GET <serverUrl>/google?code=`

---

### OIDC (OpenID Connect)

**环境变量**:
- `OIDC_ID` - Client ID
- `OIDC_SECRET` - Client Secret
- `OIDC_ISSUER` - 发行方基础 URL（系统将自动补全 OIDC 相关端点路径）
- `OIDC_AUTH_URL` - 授权端点（可选）
- `OIDC_TOKEN_URL` - Token 端点（可选）
- `OIDC_USERINFO_URL` - 用户信息端点（可选）
- `OIDC_SCOPES` - 权限范围，默认 `openid profile email`

**回调地址设置**:
```
https://你的服务域名/oidc
```

**使用方式**:
- 登录跳转: `<a href="<serverUrl>/oidc?redirect=&state=">Login with OIDC</a>`
- 获取用户信息: `GET <serverUrl>/oidc?code=`

---

[GitHub]: https://github.com
[Twitter]: https://twitter.com
[Google]: https://google.com
[Weibo]: https://weibo.com
[QQ]: https://qq.com
[OIDC]: https://openid.net/connect/
[Huawei]: https://developer.huawei.com/