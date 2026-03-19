from sqlalchemy import create_engine, text

DATABASE_URL = "mysql+pymysql://root:@127.0.0.1"
try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SHOW DATABASES"))
        print([r[0] for r in result])
except Exception as e:
    print(e)
