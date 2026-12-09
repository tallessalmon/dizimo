import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router';
import {
  Card,
  Col,
  Empty,
  List,
  Progress,
  Row,
  Select,
  Skeleton,
  Statistic,
  Typography,
  Button,
  Space,
} from 'antd';
import { WhatsAppOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useSettings } from '../lib/settings';
import { firstName, money, whatsappLink } from '../lib/format';
import { SERIES } from '../components/charts/colors';
import type { Birthday, DashboardData } from '../lib/types';

const MonthlyChart = lazy(() => import('../components/charts/MonthlyChart'));
const CommunityChart = lazy(() => import('../components/charts/CommunityChart'));

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export default function Home() {
  const { session, isAdmin } = useAuth();
  const { theme } = useSettings();
  const currentYear = dayjs().year();
  const [year, setYear] = useState(currentYear);

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', year],
    queryFn: () => api.get<DashboardData>('dashboard', { params: { year } }).then((r) => r.data),
  });
  const { data: birthdays = [] } = useQuery({
    queryKey: ['birthdays'],
    queryFn: () => api.get<Birthday[]>('dashboard/birthdays').then((r) => r.data),
  });

  const k = data?.kpis;
  const monthName = year === currentYear ? dayjs().format('MMMM') : 'dezembro';
  const pix = data?.byPaymentMode.find((m) => m.mode === 'pix')?.total ?? 0;
  const totalModes = data?.byPaymentMode.reduce((s, m) => s + m.total, 0) ?? 0;
  const today = dayjs().date();
  const scope = isAdmin ? 'Todas as comunidades' : `Comunidade ${session?.community}`;

  return (
    <>
      <section
        className="welcome"
        style={{ background: `linear-gradient(120deg, ${theme.primary}, ${theme.siderBg})` }}
      >
        <h1>
          {greeting()}, {firstName(session?.name)}!
        </h1>
        <p>
          {capitalize(dayjs().format('dddd, D [de] MMMM'))}.{' '}
          {birthdays.filter((b) => b.day === today).length > 0
            ? 'Hoje tem aniversariante na paróquia.'
            : 'Que Deus abençoe o seu serviço.'}
        </p>
        <Space wrap>
          <Link to="/dizimistas">
            <Button>Ver dizimistas</Button>
          </Link>
          <Link to="/ofertorio">
            <Button ghost>Lançar ofertório</Button>
          </Link>
        </Space>
        <img src="/santa-rosa.png" alt="" />
      </section>

      <div className="page-header" style={{ marginBottom: 14 }}>
        <div>
          <Typography.Title level={2} style={{ margin: 0, fontSize: 20 }}>
            Arrecadação de {year}
          </Typography.Title>
          <Typography.Text type="secondary">{scope}</Typography.Text>
        </div>
        <div className="actions">
          <Select
            value={year}
            onChange={setYear}
            aria-label="Ano"
            options={Array.from({ length: 5 }, (_, i) => ({
              value: currentYear - i,
              label: String(currentYear - i),
            }))}
          />
        </div>
      </div>

      <Row gutter={[16, 16]}>
        {[
          { title: `Dízimo em ${monthName}`, value: k?.titheMonth, money: true },
          { title: `Ofertório em ${monthName}`, value: k?.offertoryMonth, money: true },
          {
            title: `Total no ano`,
            value: k ? k.titheYear + k.offertoryYear : undefined,
            money: true,
            note: k && `${money(k.titheYear)} em dízimo`,
          },
          {
            title: 'Dizimistas que devolveram',
            value: k?.activeTithers,
            note: k && `de ${k.tithersCount} cadastrados`,
          },
        ].map((s) => (
          <Col xs={12} lg={6} key={s.title}>
            <Card className="kpi" variant="borderless">
              <Skeleton loading={isLoading} active paragraph={false}>
                <Statistic
                  title={s.title}
                  value={s.value ?? 0}
                  formatter={s.money ? (v) => money(Number(v)) : undefined}
                />
                {s.note && <small>{s.note}</small>}
              </Skeleton>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={16}>
          <Card title="Mês a mês" variant="borderless">
            {isLoading || !data ? (
              <Skeleton active />
            ) : (
              <Suspense fallback={<Skeleton active />}>
                <MonthlyChart data={data.monthly} />
              </Suspense>
            )}
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card
            title={`Aniversariantes de ${dayjs().format('MMMM')}`}
            variant="borderless"
            styles={{ body: { paddingTop: 4, maxHeight: 360, overflow: 'auto' } }}
          >
            {birthdays.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Nenhum aniversariante este mês"
              />
            ) : (
              <List
                dataSource={birthdays}
                renderItem={(b) => {
                  const isToday = b.day === today;
                  return (
                    <List.Item
                      actions={
                        b.phone
                          ? [
                              <a
                                key="wa"
                                href={whatsappLink(b.phone)}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`WhatsApp de ${b.fullName}`}
                              >
                                <WhatsAppOutlined style={{ fontSize: 18, color: '#25a35a' }} />
                              </a>,
                            ]
                          : []
                      }
                    >
                      <List.Item.Meta
                        avatar={
                          <span
                            className="birthday-day"
                            style={{
                              background: isToday ? theme.primary : '#f3ecee',
                              color: isToday ? '#fff' : theme.primary,
                            }}
                          >
                            {b.day}
                          </span>
                        }
                        title={b.fullName}
                        description={isToday ? 'Hoje!' : b.community}
                      />
                    </List.Item>
                  );
                }}
              />
            )}
          </Card>
        </Col>
      </Row>

      {isAdmin && data && data.byCommunity.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} xl={16}>
            <Card title="Por comunidade" variant="borderless">
              <Suspense fallback={<Skeleton active />}>
                <CommunityChart data={data.byCommunity} />
              </Suspense>
            </Card>
          </Col>
          <Col xs={24} xl={8}>
            <Card title="Como o dízimo foi devolvido" variant="borderless">
              <Progress
                percent={totalModes ? Math.round((pix / totalModes) * 100) : 0}
                strokeColor={SERIES.offertory}
                railColor="#efe9eb"
                showInfo={false}
                size={{ height: 12 }}
              />
              <Row style={{ marginTop: 12 }}>
                <Col span={12}>
                  <Statistic
                    title="PIX"
                    value={pix}
                    formatter={(v) => money(Number(v))}
                    styles={{ content: { fontSize: 20 } }}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Dinheiro"
                    value={totalModes - pix}
                    formatter={(v) => money(Number(v))}
                    styles={{ content: { fontSize: 20 } }}
                  />
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      )}
    </>
  );
}
