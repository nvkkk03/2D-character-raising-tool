@echo off
cd /d "%~dp0"
chcp 65001 >nul

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] node not found. Please install Node.js and add it to PATH.
    pause
    exit /b 1
)

if not "%~1"=="" (
    node scripts\publish-assets.js %*
) else (
    node scripts\publish-assets.js --menu
)

set EC=%errorlevel%
if "%EC%"=="0" (
    node -e "console.log('\n[完成] 执行结束，可关闭窗口')"
) else (
    node -e "console.log('\n[失败] 退出码 ' + process.argv[1] + '，请检查上方报错信息')" %EC%
)
pause
exit /b %EC%