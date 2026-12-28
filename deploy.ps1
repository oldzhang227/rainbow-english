Write-Host "=== HappyLearn -> Tencent Cloud EdgeOne (happylearn) ===" -ForegroundColor Cyan

npx --yes edgeone whoami | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "尚未登录 EdgeOne CLI，正在打开登录授权..." -ForegroundColor Yellow
    npx --yes edgeone login
    if ($LASTEXITCODE -ne 0) {
        Write-Host "登录未完成，已取消部署。" -ForegroundColor Red
        exit 1
    }
}

Write-Host "1/2 构建最新离线生产包 (dist/)..." -ForegroundColor Green
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "构建失败，请检查报错。" -ForegroundColor Red
    exit 1
}

Write-Host "2/2 自动部署到腾讯云 EdgeOne 项目: happylearn ..." -ForegroundColor Green
npx --yes edgeone makers deploy ./dist -n happylearn
