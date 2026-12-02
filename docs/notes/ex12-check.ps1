# Exercise 1.2 (steps 1-3) - self-check for MT-01 front-end.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File docs/notes/ex12-check.ps1
# Prints DAT / KHONG DAT for each check, then a summary. Exit code = number of failed checks.
# ASCII only on purpose: Windows PowerShell 5.1 misreads Vietnamese in a .ps1 saved without BOM.

$ErrorActionPreference = 'Continue'
Set-Location (Resolve-Path (Join-Path $PSScriptRoot '..\..'))
$script:passed = 0
$script:failed = 0

function Show-Check([string]$name, [bool]$ok, [string]$detail) {
    if ($ok) { $script:passed++; Write-Host ("[DAT]       " + $name + "  " + $detail) -ForegroundColor Green }
    else     { $script:failed++; Write-Host ("[KHONG DAT] " + $name + "  " + $detail) -ForegroundColor Red }
}

function Get-Count([string[]]$paths, [string]$pattern) {
    @(Select-String -Path $paths -Pattern $pattern -ErrorAction SilentlyContinue).Count
}

Write-Host "`n== 1. Docs (Done when, buoi-03_ex.md Ex 1.2) ==" -ForegroundColor Cyan
$docs = 'SPEC', 'UX', 'FE_PLAN', 'ADR-001-frontend' | ForEach-Object { "docs/systems/$_.md" }
$missing = @($docs | Where-Object { -not (Test-Path $_) })
Show-Check "4 docs in docs/systems" ($missing.Count -eq 0) ("missing: " + ($missing -join ', '))
$must = Get-Count 'docs/systems/SPEC.md' '\*\*MUST\*\*'
Show-Check "SPEC.md has >= 8 MUST APIs" ($must -ge 8) "found $must"
$ux360 = Get-Count 'docs/systems/UX.md' '360'
Show-Check "UX.md mentions 360 px" ($ux360 -ge 1) "found $ux360"
$apiRule = Get-Count 'CLAUDE.md' 'api\.ts'
Show-Check "CLAUDE.md mentions api.ts" ($apiRule -ge 1) "found $apiRule"
Show-Check "docs/system merged into docs/systems" (-not (Test-Path 'docs/system')) ""

Write-Host "`n== 2. Type-check, lint, build ==" -ForegroundColor Cyan
$out = (npx tsc -p tsconfig.app.json --noEmit 2>&1 | Out-String)
Show-Check "tsc --noEmit" ($LASTEXITCODE -eq 0) ($out.Trim())
$out = (npm run lint 2>&1 | Out-String)
$lintIssues = @($out -split "`n" | Where-Object { $_ -match '\b(warning|error)\s+\S+\(' }).Count
Show-Check "npm run lint (no warnings/errors)" (($LASTEXITCODE -eq 0) -and ($lintIssues -eq 0)) "issues: $lintIssues"
$out = (npm run build 2>&1 | Out-String)
Show-Check "npm run build" ($LASTEXITCODE -eq 0) (($out.Trim() -split "`n")[-1].Trim())

Write-Host "`n== 3. Structure and rules ==" -ForegroundColor Cyan
$pages = @(Get-ChildItem src/app -Recurse -Filter *.tsx -ErrorAction SilentlyContinue).Count
Show-Check "src/app has 11 .tsx (pages, layouts, router)" ($pages -eq 11) "found $pages"
$comps = @(Get-ChildItem src/components -Recurse -Filter *.tsx -ErrorAction SilentlyContinue).Count
Show-Check "src/components has 29 .tsx" ($comps -eq 29) "found $comps"
$fns = Get-Count 'src/lib/api.ts' '^export async function'
Show-Check "api.ts has 13 stub functions" ($fns -eq 13) "found $fns"
$hdr = Get-Count 'src/lib/api.ts' 'must match docs/systems/API\.md'
Show-Check "api.ts header comment" ($hdr -eq 1) "found $hdr"
$strict = Get-Count 'tsconfig.app.json' '"strict": true'
Show-Check "TypeScript strict" ($strict -eq 1) "found $strict"
$uiFiles = @(Get-ChildItem src/app, src/components -Recurse -Filter *.tsx | ForEach-Object FullName)
$bad = Get-Count $uiFiles 'fetch\(|style=|className='
Show-Check "no fetch/style/className in pages+components" ($bad -eq 0) "found $bad"
$nonVar = @(Select-String -Path 'src/styles/tokens.css' -Pattern '^\s+[a-z-]+\s*:' | Where-Object { $_.Line -notmatch '^\s+--' }).Count
Show-Check "tokens.css: custom properties only" ($nonVar -eq 0) "other declarations: $nonVar"

Write-Host "`n== 4. Python back-end untouched ==" -ForegroundColor Cyan
$changed = @(git status --short src/main.py src/api src/agents src/services src/models README.md Makefile 2>$null)
Show-Check "git status of back-end files is clean" ($changed.Count -eq 0) ($changed -join '; ')

Write-Host "`n== Summary ==" -ForegroundColor Cyan
Write-Host ("DAT: $script:passed   KHONG DAT: $script:failed")
Write-Host "Manual (browser): npm run dev -> http://localhost:5173/ -> / goes to /login; every link shows name + role;"
Write-Host "  /lecturer -> /lecturer/test-bank; /student -> /student/assignment; /abc -> NotFoundPage;"
Write-Host "  DevTools device mode 360 px: no horizontal scroll, no red error in Console. Stop with Ctrl+C."
exit $script:failed
