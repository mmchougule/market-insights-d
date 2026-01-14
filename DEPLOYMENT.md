# Deployment Guide

This guide covers various deployment options for the Market Insights Dashboard.

## Table of Contents

1. [Vercel Deployment](#vercel-deployment)
2. [Docker Deployment](#docker-deployment)
3. [Manual Deployment](#manual-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Post-Deployment](#post-deployment)

## Vercel Deployment

Vercel is the recommended deployment platform for Next.js applications.

### Prerequisites

- Vercel account (free tier available)
- Git repository (GitHub, GitLab, or Bitbucket)

### Steps

1. **Install Vercel CLI** (optional):
```bash
npm install -g vercel
```

2. **Deploy via Git Integration**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your Git repository
   - Configure environment variables (see below)
   - Click "Deploy"

3. **Deploy via CLI**:
```bash
# Login to Vercel
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

### Environment Variables in Vercel

Add these in Project Settings > Environment Variables:

```
REDIS_URL=redis://your-redis-url:6379
ASTER_API_KEY=your_aster_key (optional)
PANCAKESWAP_API_KEY=your_pancake_key (optional)
COINGECKO_API_KEY=your_coingecko_key (optional)
NEXT_PUBLIC_WS_URL=wss://your-websocket-url
```

### Custom Domain

1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Wait for SSL certificate provisioning

## Docker Deployment

### Create Dockerfile

Already included in the repository. Build and run:

```bash
# Build the image
docker build -t market-insights-dashboard .

# Run the container
docker run -p 3000:3000 \
  -e REDIS_URL=redis://host.docker.internal:6379 \
  -e NEXT_PUBLIC_WS_URL=ws://localhost:3001 \
  market-insights-dashboard
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - REDIS_URL=redis://redis:6379
      - NEXT_PUBLIC_WS_URL=ws://localhost:3001
    depends_on:
      - redis

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

volumes:
  redis-data:
```

Run with:
```bash
docker-compose up -d
```

## Manual Deployment

### On Ubuntu/Debian Server

1. **Install Node.js**:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. **Install Redis** (optional):
```bash
sudo apt-get install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

3. **Clone and Build**:
```bash
git clone <repository-url>
cd market-insights-dashboard
npm install
npm run build
```

4. **Configure Environment**:
```bash
cp .env.example .env
nano .env  # Edit configuration
```

5. **Run with PM2** (process manager):
```bash
npm install -g pm2
pm2 start npm --name "market-dashboard" -- start
pm2 save
pm2 startup  # Follow instructions
```

### Nginx Reverse Proxy

Create `/etc/nginx/sites-available/market-dashboard`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

Enable and reload:
```bash
sudo ln -s /etc/nginx/sites-available/market-dashboard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### SSL with Let's Encrypt

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
sudo systemctl reload nginx
```

## Environment Configuration

### Production Environment Variables

**Required**:
- `NODE_ENV=production`

**Optional** (with fallbacks):
- `REDIS_URL`: Redis connection string (app works without)
- `ASTER_API_KEY`: Aster API key (uses mocks without)
- `PANCAKESWAP_API_KEY`: PancakeSwap API key (uses mocks without)
- `COINGECKO_API_KEY`: CoinGecko API key (uses mocks without)
- `NEXT_PUBLIC_WS_URL`: WebSocket URL for real-time updates

**Rate Limiting**:
- `RATE_LIMIT_WINDOW_MS`: Rate limit window (default: 60000)
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window (default: 100)

### Development vs Production

Development:
```env
NODE_ENV=development
REDIS_URL=redis://localhost:6379
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

Production:
```env
NODE_ENV=production
REDIS_URL=redis://production-redis:6379
NEXT_PUBLIC_WS_URL=wss://yourdomain.com/ws
```

## Post-Deployment

### Health Checks

1. **Basic Health Check**:
```bash
curl https://yourdomain.com/api/market-data/prices
```

Expected response:
```json
{
  "success": true,
  "data": [...],
  "timestamp": 1234567890
}
```

2. **WebSocket Connection**:
Open browser console on dashboard page:
```javascript
console.log('WebSocket connected:', /* check for green status */);
```

### Monitoring

**Application Logs**:
```bash
# PM2
pm2 logs market-dashboard

# Docker
docker logs market-insights-dashboard

# Vercel
vercel logs
```

**Performance Monitoring**:

Set up monitoring with:
- Vercel Analytics (built-in)
- Sentry for error tracking
- LogRocket for user sessions
- Datadog/New Relic for infrastructure

**Redis Monitoring**:
```bash
redis-cli
> INFO
> MONITOR  # Watch real-time commands
```

### Scaling

**Horizontal Scaling**:

1. **Load Balancer Setup**:
```nginx
upstream market_dashboard {
    server app1:3000;
    server app2:3000;
    server app3:3000;
}

server {
    location / {
        proxy_pass http://market_dashboard;
    }
}
```

2. **Redis Cluster**:
- Use Redis Cluster or Redis Sentinel
- Update `REDIS_URL` to cluster endpoint

**Vertical Scaling**:

Vercel:
- Upgrade to Pro plan for more resources
- Enable Edge Functions for global distribution

Docker:
```bash
docker run --cpus=2 --memory=4g market-insights-dashboard
```

### Backup and Recovery

**Database Backups** (if using Redis persistence):
```bash
# Manual backup
redis-cli BGSAVE

# Automated backups
echo "0 2 * * * redis-cli BGSAVE" | crontab -
```

**Application Backup**:
- Use Git for code versioning
- Store environment variables securely (e.g., HashiCorp Vault)
- Regular database snapshots

### Troubleshooting

**Common Issues**:

1. **504 Gateway Timeout**:
   - Increase Nginx proxy timeouts
   - Check API response times
   - Verify Redis connectivity

2. **WebSocket Connection Failed**:
   - Check `NEXT_PUBLIC_WS_URL` configuration
   - Verify firewall rules allow WebSocket connections
   - Ensure Nginx/load balancer supports WebSocket upgrade

3. **High Memory Usage**:
   - Reduce React Query cache time
   - Implement pagination for large datasets
   - Monitor Redis memory usage

4. **Rate Limit Errors**:
   - Adjust rate limit configuration
   - Implement API key rotation
   - Use Redis for distributed rate limiting

**Debug Mode**:
```bash
# Enable verbose logging
DEBUG=* npm start

# Check build output
npm run build -- --debug
```

### Security Checklist

- [ ] HTTPS enabled (SSL certificate)
- [ ] Environment variables secured
- [ ] Rate limiting configured
- [ ] CORS policies set
- [ ] Security headers configured
- [ ] API keys rotated regularly
- [ ] Dependencies updated (npm audit)
- [ ] Input validation implemented
- [ ] Error messages don't leak sensitive info
- [ ] Monitoring and alerting set up

### Performance Optimization

**CDN Setup**:
- Vercel Edge Network (automatic)
- Cloudflare CDN
- AWS CloudFront

**Caching Strategy**:
- Redis for API responses (30-120s TTL)
- React Query for client-side caching
- HTTP caching headers
- Static asset caching (1 year)

**Bundle Optimization**:
```bash
# Analyze bundle size
npm run build

# Use Next.js bundle analyzer
npm install @next/bundle-analyzer
```

## Support

For deployment issues:
1. Check [GitHub Issues](https://github.com/your-repo/issues)
2. Review [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
3. Consult [Vercel Docs](https://vercel.com/docs)

## Rollback Procedure

### Vercel
```bash
vercel rollback
```

### Docker
```bash
docker pull market-insights-dashboard:previous-tag
docker stop current-container
docker run -d market-insights-dashboard:previous-tag
```

### Manual
```bash
git checkout <previous-commit>
npm install
npm run build
pm2 restart market-dashboard
```
