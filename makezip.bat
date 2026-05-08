@echo off
echo Creating soundlit2.zip (excluding node_modules)...
tar -a -c -f soundlit2_final.zip --exclude=backend\node_modules --exclude=frontend\node_modules --exclude=frontend\.next --exclude=soundlit2.zip --exclude=soundlit2_final.zip backend frontend .kiro memory.md
echo Done! File: soundlit2_final.zip
