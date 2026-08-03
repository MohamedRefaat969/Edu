$logDir = "D:\index\school-project\nova-landing"
$outFile = "$logDir\server_out.log"
$errFile = "$logDir\server_err.log"
$proc = Start-Process -NoNewWindow -FilePath "node" -ArgumentList "dist/server/node-build.mjs" -WorkingDirectory "D:\index\school-project\nova-landing" -RedirectStandardOutput $outFile -RedirectStandardError $errFile -PassThru
$proc.Id | Out-File "$logDir\server_pid.txt"
