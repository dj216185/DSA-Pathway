import os
import certifi
from dotenv import load_dotenv

load_dotenv()

uri = os.getenv('MONGODB_URI', '')
print('URI set:', bool(uri))
if uri:
    print('Prefix:', uri[:40])

print('Certifi version:', certifi.__version__)
print('CA path:', certifi.where())

import ssl
print('OpenSSL:', ssl.OPENSSL_VERSION)

# Test connection
from pymongo import MongoClient
try:
    client = MongoClient(uri, serverSelectionTimeoutMS=10000, tlsCAFile=certifi.where())
    client.admin.command('ping')
    print('Connection SUCCESS')
except Exception as e:
    print(f'Connection FAILED: {e}')
    
    # Try with tls=True and tlsAllowInvalidCertificates
    print('\nRetrying with tlsAllowInvalidCertificates...')
    try:
        client2 = MongoClient(uri, serverSelectionTimeoutMS=10000, tls=True, tlsAllowInvalidCertificates=True)
        client2.admin.command('ping')
        print('Connection with tlsAllowInvalidCertificates SUCCESS')
    except Exception as e2:
        print(f'Also failed: {e2}')
