const Base = require('./base');
const qs = require('querystring');

const OAUTH_URL = 'https://api.weibo.com/oauth2/authorize';
const ACCESS_TOKEN_URL = 'https://api.weibo.com/oauth2/access_token';
const TOKEN_INFO_URL = 'https://api.weibo.com/oauth2/get_token_info';
const USER_INFO_URL = 'https://api.weibo.com/2/users/show.json';

const {WEIBO_ID, WEIBO_SECRET} = process.env;
module.exports = class extends Base {
  static check() {
    return WEIBO_ID && WEIBO_SECRET;
  }

  static info() {
    return {
      origin: new URL(OAUTH_URL).hostname
    };
  }

  async getAccessToken(code) {
    const redirectUrl = this.getCompleteUrl('/weibo');
    const params = {
      client_id: WEIBO_ID,
      client_secret: WEIBO_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUrl
    };

    const res = await fetch(ACCESS_TOKEN_URL, {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams(params)
    });
    return res.json();    
  }

  async getUserInfoByToken({access_token}) {
    const tokenInfo = await fetch(TOKEN_INFO_URL, {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({ access_token })
    }).then(r => r.json());    
    const userInfo = await fetch(USER_INFO_URL + '?' + qs.stringify({access_token, uid: tokenInfo.uid})).then(r => r.json());
    return {
      id: userInfo.idstr,
      name: userInfo.screen_name || userInfo.name,
      email: '',
      url: userInfo.url || `https://weibo.com/u/${userInfo.id}`,
      avatar: userInfo.avatar_large || userInfo.profile_image_url,
    }
  }

  async redirect() {
    const {redirect, state} = this.ctx.params;
    const redirectUrl = this.getCompleteUrl('/weibo');
    const url = OAUTH_URL + '?' + qs.stringify({
      client_id: WEIBO_ID,
      redirect_uri: redirectUrl,
      response_type: 'code',
      state: qs.stringify({ redirect, state }),
    });
    return this.ctx.redirect(url);
  }

  async getUserInfo() {
    let { code, redirect, state } = this.ctx.params;
    let type = '';

    if (!code) return this.redirect();

    if (state) {
        const parsed = qs.parse(state);
        redirect = parsed.redirect || redirect;
        state = parsed.state || '';
        type = parsed.type || '';
    }

    if (redirect) {
      redirect = redirect + (redirect.includes('?') ? '&' : '?') + qs.stringify({ type });
    }

    if(redirect) {
      return this.ctx.redirect(redirect + (redirect.includes('?') ? '&' : '?') + qs.stringify({ code, state }));
    }

    this.ctx.type = 'json';
    const accessTokenInfo = await this.getAccessToken(code);
    const userInfo = await this.getUserInfoByToken(accessTokenInfo);
    return this.ctx.body = userInfo;
  }  
}