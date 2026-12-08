/**
 * Mock data adapter reading neutral JSON fixtures from /data/mock/.
 * Mimics realistic network latency so loading skeletons are visible and testable.
 */

import { getActiveConfig } from '../../config-loader.js';
import { normalize } from '../../utils/dom.js';

let cachedSchools = null;
let cachedStudents = null;

function delay() {
  const range = getActiveConfig().credentials?.mockUrls?.latencyMs || [120, 280];
  const [min, max] = range;
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadSchools() {
  if (cachedSchools) return cachedSchools;
  const url = getActiveConfig().credentials?.mockUrls?.schools || 'data/mock/schools.json';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load schools (${res.status})`);
  cachedSchools = await res.json();
  return cachedSchools;
}

async function loadStudents() {
  if (cachedStudents) return cachedStudents;
  const url = getActiveConfig().credentials?.mockUrls?.students || 'data/mock/students.json';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load students (${res.status})`);
  cachedStudents = await res.json();
  return cachedStudents;
}

export const mockAdapter = {
  async getSchools(queryOrFilter = '') {
    await delay();
    const schools = await loadSchools();

    let query = '';
    let district = '';
    if (typeof queryOrFilter === 'object' && queryOrFilter !== null) {
      query = queryOrFilter.query || '';
      district = queryOrFilter.district || '';
    } else {
      query = String(queryOrFilter || '');
    }

    const q = normalize(query);
    const d = normalize(district);

    return schools
      .filter((s) => {
        if (d && normalize(s.district) !== d) return false;
        if (!q) return true;
        return (
          normalize(s.name).includes(q) ||
          normalize(s.code || '').includes(q) ||
          normalize(s.district || '').includes(q) ||
          normalize(s.block || '').includes(q)
        );
      })
      .map(({ id, code, name, district: dist, block }) => ({
        id,
        code,
        name,
        district: dist,
        block,
      }));
  },

  async getClasses(schoolId) {
    await delay();
    const schools = await loadSchools();
    const school = schools.find((s) => s.id === schoolId);
    if (!school) return [];
    return (school.classes || []).map((c) => ({
      id: c.id,
      label: c.label,
      section: c.section || '',
      grade: c.grade,
    }));
  },

  async getStudents(schoolId, classId, query = '') {
    await delay();
    const students = await loadStudents();
    const q = normalize(query);

    return students
      .filter((st) => st.schoolId === schoolId && st.classId === classId)
      .filter((st) => {
        if (!q) return true;
        return (
          normalize(st.name).includes(q) ||
          normalize(st.rollNo) === q ||
          normalize(st.admissionNo || '').includes(q)
        );
      })
      // Strictly omit loginId / password from search listings
      .map(({ id, schoolId: sId, classId: cId, name, rollNo, admissionNo }) => ({
        id,
        schoolId: sId,
        classId: cId,
        name,
        rollNo,
        admissionNo,
      }));
  },

  async getCredentials(studentId) {
    await delay();
    const [schools, students] = await Promise.all([loadSchools(), loadStudents()]);
    const record = students.find((st) => st.id === studentId);
    if (!record) {
      const err = new Error('Student record not found');
      err.userMessage = 'No login details were found for this student. Please contact your teacher.';
      throw err;
    }

    const school = schools.find((s) => s.id === record.schoolId);
    const cls = school?.classes?.find((c) => c.id === record.classId);
    const classLabel = cls ? `${cls.label}${cls.section ? ` - Section ${cls.section}` : ''}` : record.classId;

    return {
      id: record.id,
      studentId: record.studentId,
      password: record.password,
      name: record.name,
      rollNo: record.rollNo,
      admissionNo: record.admissionNo,
      schoolName: school?.name || '',
      classLabel,
    };
  },
};
