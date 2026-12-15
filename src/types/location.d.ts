interface TDuration {
  from: number;
  to: number;
}

interface Query {
  duration: TDuration | null;
  type: MemoSpecType | '';
  text: string;
}

type AppRouter = '/' | '/homeboard' | '/recycle' | '/setting';

interface AppLocation {
  pathname: AppRouter;
  hash: string;
  query: Query;
}
