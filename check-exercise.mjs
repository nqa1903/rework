// Tự kiểm Bài 6 (giao agent dọn src/pricing.js từng bước) trên repo laundry-api và tệp cleanup-log.md.
// Dùng (đứng trong thư mục ex6):  node check-exercise.mjs laundry-api
// Công cụ lấy từng commit dọn ra thư mục tạm và chạy npm test ở đó; không sửa repo của bạn.
// Mã dọn do agent viết nên không chấm vẻ đẹp của mã; chấm cách bạn giữ điểm dừng và giữ hành vi.
import fs from 'node:fs';
import path from 'node:path';
import {
  Report, isRepo, readHistory, BASE_TITLES, MAIN_ANCHOR, PRICING_FILE, readFileAt, extractCommit, runTests, summary, isGreen,
  changedFiles, git, cleanTemp, readTable, rowFilled, hasCommand, bulletValue, isFilled, normalize,
} from './check.mjs';

const CHAR_TEST = 'test/pricing-characterization.test.js';
const CHAR_SHA = 'cd58303'; // mã commit "Bao quanh" do starter/setup-repo.js dựng
const repo = path.resolve(process.argv[2] || 'laundry-api');
const logFile = path.join(path.dirname(repo), 'cleanup-log.md');
const short = s => s.slice(0, 7);
const rep = new Report(`Tự kiểm Bài 6 (dọn src/pricing.js từng bước): ${repo}`);

function run() {
  if (!rep.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo ở ${repo}. Dựng bằng: node starter/setup-repo.js`)) return;
  const { commit, anchor, after } = readHistory(repo);
  const cChar = after[0];
  rep.check(anchor && commit[0].title === BASE_TITLES[0] && short(anchor.sha) === MAIN_ANCHOR && cChar && short(cChar.sha) === CHAR_SHA,
    `Ba commit đầu của main còn nguyên (mốc ${MAIN_ANCHOR}, commit test bao quanh ${CHAR_SHA})`, 'Không sửa lịch sử cũ; dựng lại bằng node starter/setup-repo.js --name <tên khác>.');
  if (!anchor || !cChar) return;
  const head = commit.at(-1).sha;
  const mine = after.slice(1);
  const odd = mine.filter(c => c.kind !== 'cleanup');
  rep.check(mine.length > 0 && odd.length === 0, 'Sau commit test bao quanh chỉ có commit "Dọn pricing bước k: ..."',
    mine.length ? `Commit lạ: ${odd.map(c => `${short(c.sha)} "${c.title}"`).join('; ')}` : 'Chưa có commit dọn nào.');
  const cleanups = mine.filter(c => c.kind === 'cleanup');
  const outside = cleanups.filter(c => c.changed.some(t => t !== PRICING_FILE));
  rep.check(cleanups.length >= 2 && outside.length === 0, `Có ít nhất 2 commit dọn, mỗi commit chỉ đổi ${PRICING_FILE} (đang có ${cleanups.length})`,
    outside.length ? `Commit đổi tệp khác: ${outside.map(c => `${short(c.sha)} ${c.changed.filter(t => t !== PRICING_FILE).join(', ')}`).join('; ')}. Agent sửa test/ hay tệp khác thì git restore tệp đó rồi giao lại.` : 'Mỗi bước một lời giao, một commit của bạn.');
  const red = [];
  for (const c of cleanups) {
    c.test = runTests(extractCommit(repo, c.sha));
    if (!isGreen(c.test)) red.push(`${short(c.sha)} (${summary(c.test)})`);
    rep.write(`${c.title} (${short(c.sha)}): npm test ${summary(c.test)}`);
  }
  rep.check(cleanups.length > 0 && red.length === 0, `npm test xanh trên từng commit dọn (${cleanups.map(c => `${short(c.sha)}: ${c.test.passed}/${c.test.total}`).join('; ') || 'chưa có'})`,
    `Commit đỏ: ${red.join('; ')}. Bước đỏ thì git restore src/pricing.js, giao lại, không commit.`);
  const charKept = readFileAt(repo, head, CHAR_TEST) === readFileAt(repo, cChar.sha, CHAR_TEST) && !changedFiles(repo, cChar.sha, head).some(t => t.startsWith('test/'));
  rep.check(charKept, 'Thư mục test/ ở commit cuối giữ nguyên như commit test bao quanh (không sửa test cho xanh)');
  rep.check(cleanups.length > 0 && changedFiles(repo, cChar.sha, head).includes(PRICING_FILE), `${PRICING_FILE} đã thật sự được dọn (khác bản ở commit test bao quanh)`);
  const st = git(repo, ['status', '--porcelain']).trim();
  rep.check(st === '', '`git status` sạch: không còn thay đổi chưa commit (bước đỏ đã git restore)', `Còn: ${st.split('\n').slice(0, 4).join('; ')}`);

  const md = fs.existsSync(logFile) ? normalize(fs.readFileSync(logFile, 'utf8')) : null;
  if (!rep.check(md !== null, 'Có cleanup-log.md cạnh thư mục laundry-api', `Không thấy ${logFile}.`)) return;
  rep.check(isFilled(bulletValue(md, 'Mô hình agent')) && isFilled(bulletValue(md, 'Mô hình quyền')), 'cleanup-log.md: đã ghi mô hình agent và mô hình quyền');
  const table = readTable(md, 'Bước', 'Việc giao agent');
  const rows = table ? table.rows.filter(h => rowFilled(h, 6)) : [];
  const need = Math.max(2, cleanups.length);
  rep.check(rows.length >= need && rows.every(h => /^(commit|restore)\b/i.test(h[4].replace(/[*`]/g, '')) && hasCommand(h[3])),
    `cleanup-log.md: bảng có ít nhất ${need} dòng, mỗi dòng có lệnh điểm dừng trong dấu backtick và Quyết định Commit hoặc Restore (đang có ${rows.length})`);
  const commitRows = rows.filter(h => /^commit\b/i.test(h[4].replace(/[*`]/g, '')));
  rep.check(commitRows.length === cleanups.length, `Số dòng Commit trong nhật ký bằng số commit dọn trong repo (${commitRows.length} và ${cleanups.length})`);
  rep.check(isFilled(bulletValue(md, 'Agent có sửa')) && hasCommand(bulletValue(md, 'Agent có sửa')), 'cleanup-log.md: dòng "Agent có sửa test/ ..." có lệnh đã dùng để kiểm (trong dấu backtick)');
}

try { run(); } finally { cleanTemp(); }
process.exit(rep.print());
