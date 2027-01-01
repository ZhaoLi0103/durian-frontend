# 小榴 durian-frontend

Vue 3 + Vite + Element Plus 申请流程看板。接口默认走本地 mock，可独立预览全部交互。

## 本地预览

```bash
npm install
npm run dev
```

浏览器打开终端提示的地址，一般是 [http://localhost:5173](http://localhost:5173)。

演示账号：

- 邮箱：`yuyan.lin@example.com`
- 密码：`123456`

登录后进入申请看板：点击阶段卡片打开抽屉，可保存资料、发送访谈、确认选校、收藏院校、润色文书、跟踪材料。文书工作台路径为 `/essays/e_ps_ucl`。

## 对接真实后端

`.env` 中设置：

```
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8080/api
```

接口约定见仓库根目录 `API.md`。
