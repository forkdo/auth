const Koa = require('koa');
const qs = require('querystring');
const pkg = require('./package.json');
const services = require('./src');

const app = new Koa();

app.use((ctx, next) => {
  if (ctx.path !== '/') {
    return next();
  }

  const avaliableService = [];
  for(const type in services) {
    const service = services[type];
    if (typeof service.check === 'function' && service.check()) {
      avaliableService.push({
        name: type,
        ...service.info(),
      });
    }
  }

  ctx.body = {
    version: pkg.version,
    services: avaliableService
  };

  next();
});

app.use(async (ctx, next) => {
  const type = ctx.path.slice(1).toLowerCase();
  if(/^wb_[a-z0-9]+\.txt/.test(type)) {
    return ctx.body = 'open.weibo.com';
  }

  if(!services[type]) {
    return next();
  }

  ctx.params = qs.parse(ctx.search.slice(1));

  const service = new services[type](ctx);
  return service.getUserInfo().catch(e => {
    ctx.status = e.statusCode || 500;
    ctx.body = JSON.stringify({
      errno: ctx.status,
      message: e.message
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
