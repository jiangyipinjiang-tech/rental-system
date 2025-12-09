# 使用 Docker 快速启动 MongoDB（开发）

下面的步骤可以在本地快速启动一个 MongoDB 实例（供后端使用），避免 mongodb-memory-server 二进制下载或手动安装 Mongo。

前提
- 已安装并运行 Docker Desktop。

启动 MongoDB

```powershell
# 在项目根目录运行（Windows PowerShell）
docker compose up -d
```

这会启动一个名为 `rental-mongo` 的容器并把本地 27017 暴露出来。

配置后端
1. 复制 `backend/.env.example` 到 `backend/.env`。
2. 确认 `MONGO_URI` 指向 `mongodb://localhost:27017/house_rental`（或你希望的数据库名）。

启动后端

```powershell
cd "d:\\房租租聘系统开发\\backend"
node server.js
```

或在开发时使用 nodemon：

```powershell
npm run dev
```

验证
- 打开浏览器或使用 curl： http://localhost:5005/ 应返回 “房屋租赁系统API”。

清理

```powershell
docker compose down
```
