import { Injectable } from '@nestjs/common';
import dayjs from 'dayjs';
import { PrismaService } from '../../prisma/prisma.service';
import { isAdmin, type JwtPayload } from '../../common/roles';

const round = (n: number) => Math.round(n * 100) / 100;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(year: number, user: JwtPayload) {
    const start = dayjs().year(year).startOf('year').toDate();
    const end = dayjs().year(year).endOf('year').toDate();
    const scope = isAdmin(user) ? {} : { community: user.community };

    const [tithes, offertories, tithersCount] = await Promise.all([
      this.prisma.tithe.findMany({
        where: { date: { gte: start, lte: end }, ...scope },
        select: {
          date: true,
          value: true,
          community: true,
          mode_pay: true,
          tither_id: true,
        },
      }),
      this.prisma.offertory.findMany({
        where: { date: { gte: start, lte: end }, ...scope },
        select: { date: true, value: true, community: true },
      }),
      this.prisma.tithers.count({ where: scope }),
    ]);

    const months = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      tithe: 0,
      offertory: 0,
    }));
    const byCommunity = new Map<string, { community: string; tithe: number; offertory: number }>();
    const byMode = new Map<string, number>();
    const community = (name: string) => {
      if (!byCommunity.has(name)) {
        byCommunity.set(name, { community: name, tithe: 0, offertory: 0 });
      }
      return byCommunity.get(name)!;
    };

    for (const t of tithes) {
      months[dayjs(t.date).month()].tithe += t.value;
      community(t.community).tithe += t.value;
      const mode = (t.mode_pay || 'outros').toLowerCase();
      byMode.set(mode, (byMode.get(mode) ?? 0) + t.value);
    }
    for (const o of offertories) {
      months[dayjs(o.date).month()].offertory += o.value;
      community(o.community).offertory += o.value;
    }

    const now = dayjs();
    const currentMonth = now.year() === year ? now.month() : 11;
    const totalTithe = tithes.reduce((s, t) => s + t.value, 0);
    const totalOffertory = offertories.reduce((s, o) => s + o.value, 0);

    return {
      year,
      kpis: {
        titheYear: round(totalTithe),
        offertoryYear: round(totalOffertory),
        titheMonth: round(months[currentMonth].tithe),
        offertoryMonth: round(months[currentMonth].offertory),
        tithersCount,
        activeTithers: new Set(tithes.map((t) => t.tither_id)).size,
      },
      monthly: months.map((m) => ({
        ...m,
        tithe: round(m.tithe),
        offertory: round(m.offertory),
      })),
      byCommunity: [...byCommunity.values()]
        .map((c) => ({
          ...c,
          tithe: round(c.tithe),
          offertory: round(c.offertory),
        }))
        .sort((a, b) => b.tithe + b.offertory - (a.tithe + a.offertory)),
      byPaymentMode: [...byMode.entries()].map(([mode, total]) => ({
        mode,
        total: round(total),
      })),
    };
  }

  /** Aniversariantes do mês (dia, nome e telefone). */
  async birthdays(user: JwtPayload) {
    const month = dayjs().month() + 1;
    const rows = await this.prisma.tithers.findMany({
      where: isAdmin(user) ? {} : { community: user.community },
      select: {
        id: true,
        fullName: true,
        birthday: true,
        phone: true,
        community: true,
      },
    });
    return rows
      .filter((r) => dayjs(r.birthday).month() + 1 === month)
      .map((r) => ({ ...r, day: dayjs(r.birthday).date() }))
      .sort((a, b) => a.day - b.day);
  }
}
