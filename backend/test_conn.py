import pymysql

passwords = ['', 'root', 'admin', 'password', '1234', '123456', 'mysql', 'root123', 'smoha', 'smoha123', 'Acaders', 'bitedash']
for p in passwords:
    try:
        conn = pymysql.connect(host='localhost', port=3306, user='root', password=p)
        print(f"SUCCESS: Password works: '{p}'")
        conn.close()
        break
    except pymysql.err.OperationalError as e:
        if e.args[0] == 1045:
            print(f"Failed: '{p}'")
            continue
        print(f"Other error with '{p}': {e}")
