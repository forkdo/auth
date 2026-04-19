const Base = require('./base');
const qs = require('querystring');

const OAUTH_URL = 'https://graph.qq.com/oauth2.0/authorize';
const ACCESS_TOKEN_URL = 'https://graph.qq.com/oauth2.0/token';
const TOKEN_INFO_URL = 'https://graph.qq.com/oauth2.0/me';
const USER_INFO_URL = 'https://graph.qq.com/user/get_user_info';

const {QQ_ID, QQ_SECRET} = process.env;
module.exports = class extends Base {
  static check() {
    return QQ_ID && QQ_SECRET;
  }

  static info() {
    return {
      origin: new URL(OAUTH_URL).hostname
    };
  }

  redirect() {
    const {redirect, state} = this.ctx.params;
    const redirectUrl = this.getCompleteUrl('/qq') + '?' + qs.stringify({redirect, state});

    const url = OAUTH_URL + '?' + qs.stringify({
      client_id: QQ_ID,
      redirect_uri: redirectUrl,
      response_type: 'code'
    });
    return this.ctx.redirect(url);
  }

  async getAccessToken(code) {
    const {redirect, state} = this.ctx.params;
    const redirectUrl = this.getCompleteUrl('/qq') + '?' + qs.stringify({redirect, state});

    const params = {
      client_id: QQ_ID,
      client_secret: QQ_SECRET,
      grant_type: 'authorization_code',
      redirect_uri: redirectUrl,
      code,
      fmt: 'json'
    };

    const res = await fetch(ACCESS_TOKEN_URL, {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams(params)
    });
    return res.json();
  }

  async getUserInfoByToken({access_token}) {
    const tokenInfo = await fetch(TOKEN_INFO_URL + '?' + qs.stringify({
      access_token,
      unionid: 1,
      fmt: 'json'
    })).then(r => r.json());

    const userInfo = await fetch(USER_INFO_URL + '?' + qs.stringify({
      access_token,
      openid: tokenInfo.openid,
      oauth_consumer_key: tokenInfo.client_id,
      format: 'json',
    })).then(r => r.json());

    return {
      id: tokenInfo.unionid,
      name: userInfo.nickname,
      email: undefined,
      url: undefined,
      avatar: userInfo.figureurl_qq_2 || userInfo.figureurl_qq_1 || userInfo.figureurl_qq || userInfo.figureurl_2 || userInfo.figureurl_1 || userInfo.figureurl,
    };
  }
}
