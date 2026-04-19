const qs = require('querystring');
module.exports = class {
  constructor(ctx) {
    this.ctx = ctx;
  }

  getCompleteUrl(url = '') {
    const { SERVER_URL } = process.env;
    const protocol = this.ctx.header['x-forwarded-proto'] || 'http';
    const host = this.ctx.header['x-forwarded-host'] || this.ctx.host;
    
    const baseUrl = SERVER_URL || protocol + '://' + host;
    if (!/^\//.test(url)) {
      url = '/' + url;
    }
    return baseUrl + url;
  }

  encodeUrlParams(urlStr) {
    try {
      const myUrl = new URL(urlStr);
      
      // 1. 使用 qs.parse 提取参数对象 (ignoreQueryPrefix 去掉 '?')
      const params = qs.parse(myUrl.search, { ignoreQueryPrefix: true });
      
      // 2. 使用 qs.stringify 重新序列化
      // 这会自动将 / 编码为 %2F，将 : 编码为 %3A 等
      const encodedSearch = qs.stringify(params, { addQueryPrefix: true });
      
      // 3. 重新拼接：协议+域名 + 路径 + 新的编码后的参数
      return `${myUrl.origin}${myUrl.pathname}${encodedSearch}`;
    } catch (error) {
      console.error('URL 解析失败:', error);
      return urlStr;
    }
  }  

  async getUserInfo() {
    let { code, redirect, state } = this.ctx.params;
    let type = '';

    if (!code) return this.redirect();
    console.log(redirect, state)

    if (state) {
        const parsed = qs.parse(state);
        redirect = parsed.redirect || redirect;
        state = parsed.state || '';
        type = parsed.type || '';
    }
    console.log(1, redirect, state, type)

    if(redirect) {
      console.log(redirect, code, state)
      return this.ctx.redirect(redirect + (redirect.includes('?') ? '&' : '?') + qs.stringify({ code, state }));
    }

    this.ctx.type = 'json';
    const accessTokenInfo = await this.getAccessToken(code);
    const userInfo = await this.getUserInfoByToken(accessTokenInfo);
    return this.ctx.body = userInfo;
  }
};
