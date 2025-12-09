# 房屋租赁系统部署指南

## 1. 系统概述

本系统是一个房屋租赁管理系统，包含前端和后端两个主要部分：
- **前端**：基于React的单页应用，提供用户界面
- **后端**：基于Express的RESTful API，提供数据服务

## 2. 环境要求

### 2.1 后端环境要求
- Node.js 14.x 或更高版本
- MongoDB 4.x 或更高版本（可选，系统支持内存数据库作为回退）

### 2.2 前端环境要求
- Node.js 14.x 或更高版本
- 静态文件服务器（如Nginx、Apache或Node.js的http-server）

## 3. 后端部署

### 3.1 安装依赖

```bash
cd backend
npm install
```

### 3.2 配置环境变量

在`backend`目录下创建`.env`文件，配置以下环境变量：

```env
# 服务器端口
PORT=5005

# MongoDB连接字符串
MONGO_URI=mongodb://localhost:27017/house_rental

# JWT密钥（用于用户认证）
JWT_SECRET=your_jwt_secret_key

# 运行环境（development/production/test）
NODE_ENV=production

# 短信服务配置（如果要启用短信功能，请填写下面三项）
# 默认已在项目中支持调用外部短信接口，示例接口：
# SMS_API_BASE=http://47.98.207.80:8888
# SMS_ACCOUNT=13921532623
# SMS_PASSWORD=52013414jyp1
```

### 3.3 启动服务器

#### 方式一：直接运行

```bash
node server.js
```

#### 方式二：使用PM2（推荐用于生产环境）

```bash
# 安装PM2
npm install -g pm2

# 启动服务器
pm run start:prod
```

### 3.4 初始化示例数据（可选）

项目包含一个数据初始化脚本，用于快速创建管理员、房东、租客、房源和若干租金记录（使用开发/测试数据库或内存型 MongoDB 回退）：

```bash
cd backend
npm run seed
```

运行成功后会在控制台打印示例用户/房源/合同的 _id，便于调试。

注意：`seed` 脚本在没有可用外部 MongoDB 时会回退到 `mongodb-memory-server`（仅在 `development` 或 `test` 环境）。


## 4. 前端部署

### 4.1 构建项目

```bash
cd frontend
npm install
npm run build
```

构建完成后，静态文件将生成在`frontend/dist`目录下。

### 4.2 配置API基础URL

在构建之前，可以通过环境变量配置API基础URL：

```bash
# Linux/Mac
REACT_APP_API_BASE=http://your-server-ip:5005/api npm run build

# Windows (PowerShell)
$env:REACT_APP_API_BASE="http://your-server-ip:5005/api"; npm run build

# Windows (CMD)
set REACT_APP_API_BASE=http://your-server-ip:5005/api && npm run build
```

### 4.3 部署静态文件

将`frontend/dist`目录下的所有文件部署到静态文件服务器（如Nginx、Apache）。

#### 使用Nginx示例配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /path/to/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API代理配置（可选）
    location /api {
        proxy_pass http://localhost:5005/api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 5. 访问系统

部署完成后，可以通过以下方式访问系统：

- **前端**：http://your-server-ip:80
- **后端API**：http://your-server-ip:5005/api

## 6. 功能验证

### 6.1 测试API可用性

```bash
# 测试用户注册API
curl -X POST http://your-server-ip:5005/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"test","email":"test@example.com","password":"123456","role":"tenant"}'
```

### 6.2 测试系统功能

1. 访问前端页面
2. 注册测试用户
3. 登录系统
4. 测试各功能模块（用户管理、房屋管理、租赁合同、租金支付等）

## 7. 注意事项

1. **安全建议**：
   - 在生产环境中，使用HTTPS协议
   - 不要在代码中硬编码敏感信息，使用环境变量
   - 定期更新依赖包，修复安全漏洞

2. **性能优化**：
   - 对于生产环境，使用PM2管理Node.js进程
   - 使用CDN加速静态资源
   - 配置适当的缓存策略

3. **数据库配置**：
   - 生产环境建议使用独立的MongoDB服务器
   - 配置适当的数据库索引，提高查询性能
   - 定期备份数据库

## 8. 故障排除

### 8.1 前端无法连接到后端

- 检查API基础URL是否正确配置
- 检查后端服务器是否运行
- 检查防火墙设置，确保端口5005对外开放

### 8.2 数据库连接失败

- 检查MongoDB服务是否运行
- 检查MONGO_URI是否正确配置
- 检查数据库用户权限

### 8.3 501错误（未实现的方法）

- 检查前端API调用的端点是否在后端路由中实现
- 检查HTTP方法是否正确（GET/POST/PUT/DELETE）
