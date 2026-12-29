// The order here is the order on the home page.
import fractions from './fractions.js';
import percents from './percents.js';
import ratios from './ratios.js';
import integers from './integers.js';
import expressions from './expressions.js';
import equations from './equations.js';
import geometry from './geometry.js';
import data from './data.js';

export const chapters = [fractions, percents, ratios, integers, expressions, equations, geometry, data];
export const chapterById = (id) => chapters.find((c) => c.id === id);
