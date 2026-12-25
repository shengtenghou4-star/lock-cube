# Independent re-check of a design, written separately from the C search code.
# Pieces are plain sets of unit cells; a move slides any group of pieces any
# distance along one axis; a group is free once it can keep sliding forever.
import sys, itertools
from collections import deque

N = 4  # replaced at run time from the length of the design string
AX = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
AXN = ['+x', '-x', '+y', '-y', '+z', '-z']
FAR = 40


def parse(lab):
    pcs = {}
    for i, ch in enumerate(lab):
        if ch == '.':
            continue
        x, y, z = i // (N * N), (i // N) % N, i % N
        pcs.setdefault(ch, set()).add((x, y, z))
    return pcs


def connected(cells):
    cells = set(cells)
    st = [next(iter(cells))]
    seen = {st[0]}
    while st:
        x, y, z = st.pop()
        for dx, dy, dz in AX:
            c = (x + dx, y + dy, z + dz)
            if c in cells and c not in seen:
                seen.add(c)
                st.append(c)
    return len(seen) == len(cells)


def placed(pcs, name, off):
    ox, oy, oz = off
    return {(x + ox, y + oy, z + oz) for (x, y, z) in pcs[name]}


def collides(pcs, state, names, G):
    occ = set()
    for n in names:
        if n not in G:
            occ |= placed(pcs, n, state[n])
    for n in G:
        if placed(pcs, n, state[n]) & occ:
            return True
    return False


def norm(state, names):
    a = state[names[0]]
    return tuple((state[n][0] - a[0], state[n][1] - a[1], state[n][2] - a[2]) for n in names)


def first_exits(pcs, names, start):
    """BFS. Returns (depth, [(path, G, dir, state_at_exit)]) for all exits at the
    smallest depth, or (None, []) if nothing can ever be taken out."""
    names = sorted(names)
    s0 = dict(zip(names, norm(start, names)))
    q = deque([(s0, [])])
    seen = {norm(s0, names)}
    best = None
    out = []
    subsets = []
    for r in range(1, len(names)):
        for G in itertools.combinations(names, r):
            subsets.append(set(G))
    while q:
        st, path = q.popleft()
        if best is not None and len(path) > best:
            break
        for G in subsets:
            others = set()
            for n in names:
                if n not in G:
                    others |= placed(pcs, n, st[n])
            gcells0 = set()
            for n in G:
                gcells0 |= placed(pcs, n, st[n])
            for di, (dx, dy, dz) in enumerate(AX):
                ax = di // 2
                sgn = 1 if di % 2 == 0 else -1
                lim_o = max(c[ax] * sgn for c in others)
                cur = dict(st)
                free = False
                for k in range(1, FAR + 1):
                    gc = {(x + dx * k, y + dy * k, z + dz * k) for (x, y, z) in gcells0}
                    if gc & others:
                        break
                    if min(c[ax] * sgn for c in gc) > lim_o:
                        free = True  # completely past everything else: it can keep going
                        break
                    for n in G:
                        o = st[n]
                        cur[n] = (o[0] + dx * k, o[1] + dy * k, o[2] + dz * k)
                    if best is None:
                        key = norm(cur, names)
                        if key not in seen:
                            seen.add(key)
                            q.append((dict(zip(names, key)), path + [(tuple(sorted(G)), AXN[di], k)]))
                if free:
                    if best is None:
                        best = len(path)
                    if len(path) == best:
                        out.append((path + [(tuple(sorted(G)), AXN[di], 'out')], G, di, dict(st)))
    return best, out


def take_apart(pcs, names, start, memo):
    """Fewest-moves complete disassembly: returns (levels, moves) or None."""
    names = sorted(names)
    if len(names) == 1:
        return [], []
    key = (tuple(names), norm(start, names))
    if key in memo:
        return memo[key]
    depth, exits = first_exits(pcs, names, start)
    res = None
    if depth is not None:
        for path, G, di, st in exits:
            a = take_apart(pcs, list(G), st, memo)
            if a is None:
                continue
            b = take_apart(pcs, [n for n in names if n not in G], st, memo)
            if b is None:
                continue
            cand = ([depth + 1] + a[0] + b[0], path + a[1] + b[1])
            if res is None or sum(cand[0]) < sum(res[0]):
                res = cand
            # every exit at the smallest depth is tried; the fewest total moves is kept
    memo[key] = res
    return res


def main():
    global N
    lab = sys.argv[1]
    N = round(len(lab) ** (1 / 3))
    pcs = parse(lab)
    names = sorted(pcs)
    assert len(lab) == N ** 3
    for n in names:
        assert connected(pcs[n]), f'piece {n} is not one connected part'
    holes = lab.count('.')
    start = {n: (0, 0, 0) for n in names}
    res = take_apart(pcs, names, start, {})
    sizes = {n: len(pcs[n]) for n in names}
    if res is None:
        print('RESULT not separable', sizes)
        return
    levels, moves = res
    print('RESULT level', '.'.join(map(str, levels)), 'total', sum(levels), 'holes', holes, 'sizes', sizes)
    if len(sys.argv) > 2:
        for i, (G, d, k) in enumerate(moves, 1):
            print(i, '+'.join(G), d, k)


if __name__ == '__main__':
    main()
