/* 중흥교회 교육부 출석부: 인명부의 명단을 불러와 예배출석부에 기록합니다. */
const SHEET = '예배출석부';
const ROSTER = '인명부';
const WEEKS = 52;
const DEPTS = ['유치부', '초등부', '중등부', '고등부'];
const TEACHER = '교사';

/* 2027년 1월 3일부터 n번째 주일 */
function sunday_(n) {
  return new Date(Date.UTC(2027, 0, 3 + 7 * n)).toISOString().slice(0, 10);
}

/* 수식이 있는 칸은 덮어쓰지 않습니다. */
function put_(sheet, row, col, value) {
  if (!sheet.getRange(row, col).getFormula()) sheet.getRange(row, col).setValue(value);
}

/* 제목 줄을 찾아 이름, 구분, 날짜 칸의 위치를 확인합니다. */
function table_(book) {
  const sheet = book.getSheetByName(SHEET);
  if (!sheet) throw new Error("'" + SHEET + "' 시트를 찾을 수 없습니다.");
  const range = sheet.getDataRange();
  const text = range.getDisplayValues();
  const values = range.getValues();
  const squash = function (v) { return String(v).replace(/\s/g, ''); };
  let head = -1;
  for (let i = 0; i < text.length && head < 0; i++) {
    if (text[i].map(squash).indexOf('이름') >= 0) head = i;
  }
  if (head < 0) throw new Error("'이름' 제목 칸을 찾을 수 없습니다.");
  const titles = text[head].map(squash);
  const nameCol = titles.indexOf('이름');
  const typeCol = titles.indexOf('구분');
  if (typeCol < 0) throw new Error("'구분' 제목 칸을 찾을 수 없습니다.");
  const days = text[head + 1] || [];
  let dateCol = -1;
  for (let c = nameCol + 1; c < days.length && dateCol < 0; c++) {
    if (squash(days[c]) === '3일') dateCol = c;
  }
  for (let n = 0; n < WEEKS; n++) {
    if (dateCol < 0 || squash(days[dateCol + n]) !== Number(sunday_(n).slice(8)) + '일') {
      throw new Error('날짜 칸이 2027년 주일과 다릅니다: ' + sunday_(n));
    }
  }
  const rows = [];
  let i = head + 2;
  /* 연번이 있는 줄만 명단으로 봅니다. '일 통계' 줄에서 멈춥니다. */
  for (; i < text.length && /^\d+$/.test(squash(text[i][0])); i++) {
    rows.push({
      row: i + 1,
      type: squash(clean_(values[i][typeCol])),
      linked: !!sheet.getRange(i + 1, nameCol + 1).getFormula(),
      name: clean_(values[i][nameCol]),
      marks: values[i].slice(dateCol, dateCol + WEEKS).map(function (v) { return v === true; })
    });
  }
  if (!rows.length) throw new Error('명단 줄(연번)을 찾을 수 없습니다.');
  return { sheet: sheet, rows: rows, nameCol: nameCol + 1, typeCol: typeCol + 1, dateCol: dateCol + 1 };
}

function idOf_(r) { return r.type + '|' + r.name; }
function isTeacher_(r) { return r.type.indexOf(TEACHER) >= 0; }

/* 인명부에서는 구분과 이름만 읽습니다. 연락처 등은 프로그램으로 보내지 않습니다. */
function roster_(book) {
  const sheet = book.getSheetByName(ROSTER);
  if (!sheet) throw new Error("'" + ROSTER + "' 시트를 찾을 수 없습니다.");
  const text = sheet.getDataRange().getDisplayValues();
  const squash = function (v) { return String(v).replace(/\s/g, ''); };
  let head = -1;
  for (let i = 0; i < text.length && head < 0; i++) {
    if (text[i].map(squash).indexOf('이름') >= 0) head = i;
  }
  if (head < 0) throw new Error("인명부에서 '이름' 제목 칸을 찾을 수 없습니다.");
  const titles = text[head].map(squash);
  const nameCol = titles.indexOf('이름');
  const typeCol = titles.indexOf('구분');
  const noCol = titles.indexOf('연번');
  if (typeCol < 0 || noCol < 0) throw new Error("인명부에서 '연번', '구분' 제목 칸을 찾을 수 없습니다.");
  /* 개인 정보 칸: 연번 다음부터 '비고'까지 */
  const endCol = titles.indexOf('비고', nameCol);
  const width = (endCol < 0 ? nameCol : endCol) - noCol + 1;
  const rows = [];
  const people = [];
  const seen = {};
  for (let i = head + 1; i < text.length; i++) {
    const row = {
      row: i + 1,
      no: squash(text[i][noCol]),
      type: squash(clean_(text[i][typeCol])),
      raw: clean_(text[i][typeCol]),
      name: clean_(text[i][nameCol]),
      blank: text[i].slice(noCol + 1, noCol + width).every(function (v) { return !String(v).trim(); })
    };
    if (!row.name && !/^\d+$/.test(row.no)) continue;
    rows.push(row);
    if (row.name && !seen[idOf_(row)]) {
      seen[idOf_(row)] = true;
      people.push(row);
    }
  }
  return { sheet: sheet, rows: rows, people: people, head: head + 1,
    noCol: noCol + 1, nameCol: nameCol + 1, typeCol: typeCol + 1, width: width };
}

/* 같은 부서의 빈 줄, 없으면 구분이 비어 있는 줄을 씁니다. 다른 부서의 빈 줄은 남겨 둡니다. */
function take_(pool, type) {
  let i = pool.findIndex(function (r) { return r.type === type; });
  if (i < 0) i = pool.findIndex(function (r) { return !r.type; });
  return i < 0 ? null : pool.splice(i, 1)[0];
}

/* 예배출석부에 아직 없는 사람 */
function missing_(t, list) {
  const have = {};
  t.rows.forEach(function (r) { if (r.name) have[idOf_(r)] = true; });
  return list.people.filter(function (p) { return !have[idOf_(p)]; });
}

/* 인명부의 새 이름을 예배출석부에 넣습니다. 기존 출석 체크는 지우지 않습니다. */
function sync_(book) {
  let t = table_(book);
  const list = roster_(book);
  const wanted = {};
  list.people.forEach(function (p) { wanted[idOf_(p)] = true; });
  const added = [];
  missing_(t, list).forEach(function (p) {
    /* 구분만 바뀐 경우에는 기존 줄을 이어서 사용합니다. */
    const same = t.rows.filter(function (r) { return r.name === p.name && !wanted[idOf_(r)]; });
    const alone = list.people.filter(function (o) { return o.name === p.name; }).length === 1;
    if (same.length === 1 && alone) {
      put_(t.sheet, same[0].row, t.typeCol, p.raw);
      same[0].type = p.type;
    } else {
      added.push(p);
    }
  });
  if (!added.length) return;
  const isFree = function (r) { return !r.name && !r.linked; };
  const trial = t.rows.filter(isFree);
  const short = added.filter(function (p) { return !take_(trial, p.type); }).length;
  if (short > 0) {
    addRows_(t, short);
    t = table_(book);
  }
  const free = t.rows.filter(isFree);
  added.forEach(function (p, i) {
    const row = take_(free, p.type).row;
    t.sheet.getRange(row, t.dateCol, 1, WEEKS).setValues([new Array(WEEKS).fill(false)]);
    put_(t.sheet, row, t.typeCol, p.raw);
    put_(t.sheet, row, t.nameCol, p.name);
  });
}

/* 인명부 순서대로, 예배출석부의 체크를 붙여서 보냅니다. */
function read_(book) {
  const marks = {};
  table_(book).rows.forEach(function (r) {
    if (r.name && !marks[idOf_(r)]) marks[idOf_(r)] = r.marks;
  });
  const people = roster_(book).people.map(function (p) {
    const dept = DEPTS.filter(function (d) { return p.raw.indexOf(d) >= 0; })[0] || '';
    const grade = isTeacher_(p) ? '' : p.raw.replace(dept, '').trim();
    return { id: idOf_(p), type: isTeacher_(p) ? 'teacher' : 'student',
      dept: isTeacher_(p) ? '' : dept, grade: grade, name: p.name,
      marks: marks[idOf_(p)] || new Array(WEEKS).fill(false) };
  });
  return { people: people };
}

function week_(date) {
  for (let n = 0; n < WEEKS; n++) {
    if (sunday_(n) !== date) continue;
    return n;
  }
  throw new Error('2027년 주일만 저장할 수 있습니다.');
}

function find_(t, id) {
  for (let i = 0; i < t.rows.length; i++) {
    if (t.rows[i].name && idOf_(t.rows[i]) === id) return t.rows[i];
  }
  throw new Error('명단이 바뀌었습니다. 새로 고친 뒤 다시 시도해 주세요.');
}

/**
 * 첫 저장: 결석자를 뺀 전원을 출석(체크)으로 표시합니다.
 * 다른 선생님이 이미 저장한 주일이면 결석자의 체크만 해제합니다.
 */
function saveWeek(date, kind, absentIds) {
  const n = week_(date);
  return function (book) {
    const t = table_(book);
    const listed = {};
    roster_(book).people.forEach(function (p) { listed[idOf_(p)] = true; });
    const group = t.rows.filter(function (r) {
      return r.name && listed[idOf_(r)] && isTeacher_(r) === (kind === 'teacher');
    });
    const recorded = group.some(function (r) { return r.marks[n]; });
    group.forEach(function (r) {
      const absent = absentIds.indexOf(idOf_(r)) >= 0;
      if (absent && r.marks[n]) t.sheet.getRange(r.row, t.dateCol + n).setValue(false);
      else if (!absent && !recorded) t.sheet.getRange(r.row, t.dateCol + n).setValue(true);
    });
  };
}

function setMark(date, id, present) {
  const n = week_(date);
  return function (book) {
    const t = table_(book);
    t.sheet.getRange(find_(t, id).row, t.dateCol + n).setValue(present === true);
  };
}

/* 수식으로 해석되는 첫 글자와 구분 기호를 제거합니다. */
function clean_(v) {
  return String(v || '').replace(/\|/g, '').trim().replace(/^[=+\-@\s]+/, '').slice(0, 30);
}

function typeOf_(p) {
  if (p.type === 'teacher') return TEACHER;
  if (DEPTS.indexOf(p.dept) < 0) throw new Error('부서를 선택해 주세요.');
  const grade = clean_(p.grade);
  return grade ? p.dept + ' ' + (/^\d+$/.test(grade) ? grade + '학년' : grade) : p.dept;
}

/* 빈 줄이 모자라면 마지막 명단 줄 앞에 줄을 넣어 합계 수식 범위가 늘어나게 합니다. */
function addRows_(t, count) {
  const sheet = t.sheet;
  const last = t.rows[t.rows.length - 1].row;
  const width = sheet.getLastColumn();
  sheet.insertRowsBefore(last, count);
  const source = sheet.getRange(last + count, 1, 1, width);
  for (let i = 0; i < count; i++) {
    const row = last + i;
    source.copyTo(sheet.getRange(row, 1, 1, width));
    sheet.getRange(row, t.typeCol).setValue('');
    sheet.getRange(row, t.nameCol).setValue('');
    sheet.getRange(row, t.dateCol, 1, WEEKS).setValues([new Array(WEEKS).fill(false)]);
  }
  const first = t.rows[0].row;
  const numbers = [];
  for (let i = 0; i < t.rows.length + count; i++) numbers.push([i + 1]);
  sheet.getRange(first, 1, numbers.length, 1).setValues(numbers);
}

function person_(book, id) {
  const list = roster_(book);
  const rows = list.rows.filter(function (r) { return r.name && idOf_(r) === id; });
  if (!rows.length) throw new Error('인명부가 바뀌었습니다. 새로 고친 뒤 다시 시도해 주세요.');
  return { list: list, rows: rows };
}

/* 완전히 빈 줄에 쓰고, 모자라면 아래에 이어 씁니다. 옆의 반 편성 표는 건드리지 않습니다. */
function addPeople(entries) {
  return function (book) {
    const list = roster_(book);
    const sheet = list.sheet;
    const seen = {};
    list.people.forEach(function (p) { seen[idOf_(p)] = true; });
    const free = list.rows.filter(function (r) { return !r.name && r.blank; });
    const last = list.rows.length ? list.rows[list.rows.length - 1] : { row: list.head, no: '0' };
    let row = last.row;
    let no = Number(last.no) || list.rows.length;
    let count = 0;
    entries.forEach(function (p) {
      const raw = typeOf_(p);
      const next = { type: raw.replace(/\s/g, ''), name: clean_(p.name) };
      if (!next.name || seen[idOf_(next)]) return;
      seen[idOf_(next)] = true;
      let target = take_(free, next.type);
      if (!target) {
        target = { row: ++row };
        if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);
        const range = sheet.getRange(row, list.noCol, 1, list.width);
        if (list.rows.length) sheet.getRange(last.row, list.noCol, 1, list.width).copyTo(range);
        range.setValues([new Array(list.width).fill('')]);
        sheet.getRange(row, list.noCol).setValue(++no);
      }
      sheet.getRange(target.row, list.typeCol).setValue(raw);
      sheet.getRange(target.row, list.nameCol).setValue(next.name);
      count++;
    });
    return count;
  };
}

function updatePerson(id, change) {
  return function (book) {
    const found = person_(book, id);
    const raw = typeOf_(change);
    const next = { type: raw.replace(/\s/g, ''), name: clean_(change.name) };
    if (!next.name) throw new Error('이름을 입력해 주세요.');
    const key = idOf_(next);
    if (key !== id && found.list.people.some(function (p) { return idOf_(p) === key; })) {
      throw new Error('이미 같은 이름이 있습니다.');
    }
    found.rows.forEach(function (r) {
      put_(found.list.sheet, r.row, found.list.typeCol, raw);
      put_(found.list.sheet, r.row, found.list.nameCol, next.name);
    });
    /* 출석 기록이 이어지도록 예배출석부의 이름도 바꿉니다. */
    const t = table_(book);
    t.rows.forEach(function (r) {
      if (!r.name || idOf_(r) !== id) return;
      put_(t.sheet, r.row, t.typeCol, raw);
      put_(t.sheet, r.row, t.nameCol, next.name);
    });
  };
}

/* 인명부의 해당 줄(이름, 연락처 등)만 비웁니다. 출석 기록은 남깁니다. */
function deletePerson(id) {
  return function (book) {
    const found = person_(book, id);
    if (table_(book).rows.some(function (r) { return r.linked && idOf_(r) === id; })) {
      throw new Error('예배출석부가 인명부와 수식으로 연결되어 있어, 삭제는 시트에서 직접 해 주세요.');
    }
    found.rows.forEach(function (r) {
      found.list.sheet.getRange(r.row, found.list.noCol + 1, 1, found.list.width - 1)
        .setValues([new Array(found.list.width - 1).fill('')]);
    });
  };
}
