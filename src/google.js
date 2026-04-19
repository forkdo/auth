const Base = require('./base');
const qs = require('querystring');

const OAUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const ACCESS_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const USER_INFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';

const {GOOGLE_ID, GOOGLE_SECRET} = process.env;
module.exports = class extends Base {
  static check() {
    return GOOGLE_ID && GOOGLE_SECRET;
  }

  static info() {
    return {
      origin: new URL(OAUTH_URL).hostname
    };
  }
  
  constructor(ctx) {
    super(ctx);
  }

  async getAccessToken(code) {
    const params = {
      client_id: GOOGLE_ID,
      client_secret: GOOGLE_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: this.getCompleteUrl('/google')
    };

    const res = await fetch(ACCESS_TOKEN_URL, {
      method: 'POST',
      headers: {'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams(params)
    });
    return res.json();
  }

  async getUserInfoByToken({access_token}) {
    const user = await fetch(USER_INFO_URL, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${access_token}`
      }
    }).then(r => r.json());
    
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      url: '',
      avatar: user.picture,
    }
  }

  async getUserInfo() {
    const {code, state: _state} = this.ctx.params;
    const {redirect, state} = qs.parse(_state);
    if(!code) {
      return this.redirect();
    }

    if(redirect && this.ctx.headers['user-agent'] !== '@waline') {
      return this.ctx.redirect(redirect + (redirect.includes('?') ? '&' : '?') + qs.stringify({ code, state }));
    }

    this.ctx.type = 'json';
    const accessTokenInfo = await this.getAccessToken(code);
    const userInfo = await this.getUserInfoByToken(accessTokenInfo);
    return this.ctx.body = userInfo;
  }

  async redirect() {
    const {redirect, state} = this.ctx.params;
    const redirectUrl = this.getCompleteUrl('/google');

    const url = OAUTH_URL + '?' + qs.stringify({
      client_id: GOOGLE_ID,
      redirect_uri: redirectUrl,
      scope: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
      ].join(' '),
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent',
      state: qs.stringify({redirect, state}),
    });
    return this.ctx.redirect(url);
  }  
};